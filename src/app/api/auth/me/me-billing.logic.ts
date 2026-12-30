import { calculateBillingState, resolveBillingTarget } from '@/core/billing/quota-engine.logic';
import { doesPlanCoverTarget } from '@/core/billing/plan-target-rules';
import { hasActiveLinkedCtAccess, hasPersonalActiveSubscription, resolveActiveCtId } from '@/services/ct-billing-guard';
import { resolveClubLinkedAthleteBilling } from '@/services/athlete-club-billing.logic';
import { resolveGuardianLinkedAthleteBilling } from '@/services/athlete-guardian-billing.logic';
import { findClosedAthleteClubNotice } from '@/services/athlete-closed-club-notice.logic';
import { getLatestPersonalSubscription, resolveCoachLinkedAthleteBilling } from '@/services/athlete-coach-billing.logic';
import { loadTargetExemptionState } from '@/services/billing-exemption-eval.service';
import { attachTrialRetention, buildCtBillingState, countBillingMatches, shouldSkipMatchCount, toFeeDiscountInfo, type ResolveBillingOptions } from './me-billing-helpers.logic';
import type { TargetExemptionState } from '@/services/billing-exemption-eval.service';
import type { BillingAccountState } from '@/types/billing';

export type { ResolveBillingOptions };

async function resolveClosedNoticeIfApplicable(opts: ResolveBillingOptions, hasPaid: boolean) {
  if (opts.activeArea !== 'ATLETA' || opts.activeContextId !== 'PARTICULAR' || hasPaid || opts.userBillingExempt) return {};
  return findClosedAthleteClubNotice(opts.userId);
}

const AUTONOMOUS_AREAS = new Set(['ATLETA', 'ANOTADOR', 'RESPONSAVEL']);

function pickSubStatus(
  latestSub: { status: string; pastDueSince: Date | null; planTier?: string | null } | null,
  target: ReturnType<typeof resolveBillingTarget>,
) {
  const covers = latestSub && target && latestSub.planTier ? doesPlanCoverTarget(latestSub.planTier, target) : true;
  return { subscriptionStatus: covers ? (latestSub?.status ?? null) : null, pastDueSince: covers ? (latestSub?.pastDueSince ?? null) : null };
}

async function resolvePersonalFallback(
  opts: ResolveBillingOptions, matchesCount: number, isParticular: boolean, preloadedUserEx?: TargetExemptionState | null,
): Promise<BillingAccountState> {
  const target = resolveBillingTarget({ role: opts.role, activeContextId: opts.activeContextId, activeArea: opts.activeArea, canOperate: opts.canOperate });
  const skipClubLink = isParticular || (opts.activeArea ? AUTONOMOUS_AREAS.has(opts.activeArea) : false);
  const [isLinkedToPayingEntity, hasActivePaidPlan] = await Promise.all([
    skipClubLink ? Promise.resolve(false) : hasActiveLinkedCtAccess(opts.memberships),
    hasPersonalActiveSubscription(opts.userId, target, opts.playerId),
  ]);
  const [latestSub, closedNotice, userExemption] = await Promise.all([
    hasActivePaidPlan ? Promise.resolve(null) : getLatestPersonalSubscription(opts.userId, opts.playerId),
    resolveClosedNoticeIfApplicable(opts, hasActivePaidPlan),
    preloadedUserEx ? Promise.resolve(preloadedUserEx) : loadTargetExemptionState({ userId: opts.userId }),
  ]);
  const hasPolicyRecord = Boolean(userExemption.accessEvaluation || userExemption.trialBlockedByExemption);
  const personalBilling = calculateBillingState({
    role: opts.role, activeContextId: opts.activeContextId, activeArea: opts.activeArea,
    isLinkedToPayingEntity, isBillingExempt: hasPolicyRecord ? false : Boolean(opts.userBillingExempt),
    accessExemption: userExemption.accessEvaluation, trialBlockedByExemption: userExemption.trialBlockedByExemption,
    hasActivePaidPlan, canOperate: opts.canOperate, ...pickSubStatus(latestSub, target),
    matchesCount, accountCreatedAt: opts.createdAt,
  });
  return attachTrialRetention(
    { ...personalBilling, activeFeeDiscount: toFeeDiscountInfo(userExemption.feeDiscount), ...closedNotice },
    opts.userTrialExpiredAt,
  );
}

export async function resolveUserBillingState(opts: ResolveBillingOptions): Promise<BillingAccountState> {
  if (opts.role === 'ADMIN' || opts.role === 'SUPORTE') {
    return calculateBillingState({
      role: opts.role, activeContextId: opts.activeContextId, activeArea: opts.activeArea,
      matchesCount: 0, accountCreatedAt: opts.createdAt,
    });
  }

  const isParticular = opts.activeContextId === 'PARTICULAR' || opts.activeArea === 'TREINADOR_AVULSO';
  const ctId = resolveActiveCtId(opts.activeContextId, opts.activeArea, opts.memberships) ?? opts.activeCt?.id ?? null;
  const matchesCount = shouldSkipMatchCount(opts, ctId) ? 0 : await countBillingMatches(opts.userId, ctId);
  if (ctId) {
    const ctExemption = await loadTargetExemptionState({ ctId });
    return buildCtBillingState(opts, matchesCount, ctExemption);
  }

  const effectiveArea = opts.activeArea ?? (opts.playerId ? 'ATLETA' : null);
  const preloadedUserEx = effectiveArea === 'ATLETA' ? await loadTargetExemptionState({ userId: opts.userId }) : null;

  const clubBilling = await resolveClubLinkedAthleteBilling({
    userId: opts.userId, activeContextId: opts.activeContextId, activeArea: effectiveArea,
    personalMatchesCount: matchesCount, userCreatedAt: opts.createdAt,
    userBillingExempt: opts.userBillingExempt, playerId: opts.playerId, preloadedUserEx,
  });
  if (clubBilling) return attachTrialRetention(clubBilling, opts.userTrialExpiredAt);

  const coachBilling = await resolveCoachLinkedAthleteBilling({
    userId: opts.userId, activeArea: effectiveArea, personalMatchesCount: matchesCount,
    userCreatedAt: opts.createdAt, userBillingExempt: opts.userBillingExempt, playerId: opts.playerId, preloadedUserEx,
  });
  if (coachBilling) return attachTrialRetention(coachBilling, opts.userTrialExpiredAt);

  const guardianBilling = await resolveGuardianLinkedAthleteBilling({
    userId: opts.userId, activeArea: effectiveArea, playerId: opts.playerId, userBillingExempt: opts.userBillingExempt,
    personalMatchesCount: matchesCount, userCreatedAt: opts.createdAt, preloadedUserEx,
  });
  if (guardianBilling) return guardianBilling;

  return resolvePersonalFallback(opts, matchesCount, isParticular, preloadedUserEx);
}
