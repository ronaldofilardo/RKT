import { calculateBillingState, resolveBillingTarget } from '@/core/billing/quota-engine.logic';
import { doesPlanCoverTarget } from '@/core/billing/plan-target-rules';
import { hasActiveLinkedCtAccess, hasPersonalActiveSubscription, resolveActiveCtId } from '@/services/ct-billing-guard';
import { resolveClubLinkedAthleteBilling } from '@/services/athlete-club-billing.logic';
import { resolveGuardianLinkedAthleteBilling } from '@/services/athlete-guardian-billing.logic';
import { findClosedAthleteClubNotice } from '@/services/athlete-closed-club-notice.logic';
import { getLatestPersonalSubscription, resolveCoachLinkedAthleteBilling } from '@/services/athlete-coach-billing.logic';
import { loadTargetExemptionState } from '@/services/billing-exemption-eval.service';
import {
  buildCtBillingState,
  countBillingMatches,
  shouldSkipMatchCount,
  type ResolveBillingOptions,
} from './me-billing-helpers.logic';
import type { BillingAccountState } from '@/types/billing';

export type { ResolveBillingOptions };

async function resolveClosedNoticeIfApplicable(opts: ResolveBillingOptions, hasPaid: boolean) {
  if (opts.activeArea !== 'ATLETA' || opts.activeContextId !== 'PARTICULAR' || hasPaid || opts.userBillingExempt) return {};
  return findClosedAthleteClubNotice(opts.userId);
}

async function resolvePersonalFallback(
  opts: ResolveBillingOptions,
  matchesCount: number,
  isParticular: boolean,
): Promise<BillingAccountState> {
  const target = resolveBillingTarget({
    role: opts.role, activeContextId: opts.activeContextId, activeArea: opts.activeArea, canOperate: opts.canOperate,
  });
  const isAutonomous = opts.activeArea === 'ATLETA' || opts.activeArea === 'ANOTADOR' || opts.activeArea === 'RESPONSAVEL';
  const [isLinkedToPayingEntity, hasActivePaidPlan] = await Promise.all([
    isParticular || isAutonomous ? Promise.resolve(false) : hasActiveLinkedCtAccess(opts.memberships),
    hasPersonalActiveSubscription(opts.userId, target, opts.playerId),
  ]);
  const [latestSub, closedNotice, userExemption] = await Promise.all([
    hasActivePaidPlan ? Promise.resolve(null) : getLatestPersonalSubscription(opts.userId, opts.playerId),
    resolveClosedNoticeIfApplicable(opts, hasActivePaidPlan),
    loadTargetExemptionState({ userId: opts.userId }),
  ]);
  const subCoversTarget = latestSub && target && latestSub.planTier ? doesPlanCoverTarget(latestSub.planTier, target) : true;
  const hasPolicyRecord = Boolean(userExemption.accessEvaluation || userExemption.trialBlockedByExemption);
  const personalBilling = calculateBillingState({
    role: opts.role, activeContextId: opts.activeContextId, activeArea: opts.activeArea,
    isLinkedToPayingEntity, isBillingExempt: hasPolicyRecord ? false : Boolean(opts.userBillingExempt),
    accessExemption: userExemption.accessEvaluation,
    trialBlockedByExemption: userExemption.trialBlockedByExemption,
    hasActivePaidPlan, canOperate: opts.canOperate,
    subscriptionStatus: subCoversTarget ? (latestSub?.status ?? null) : null,
    pastDueSince: subCoversTarget ? (latestSub?.pastDueSince ?? null) : null,
    matchesCount, accountCreatedAt: opts.createdAt,
  });
  return { ...personalBilling, ...closedNotice };
}

export async function resolveUserBillingState(opts: ResolveBillingOptions): Promise<BillingAccountState> {
  if (opts.role === 'ADMIN' || opts.role === 'SUPORTE') {
    return calculateBillingState({
      role: opts.role, activeContextId: opts.activeContextId, activeArea: opts.activeArea,
      matchesCount: 0, accountCreatedAt: opts.createdAt,
    });
  }

  const isParticular = opts.activeContextId === 'PARTICULAR' || opts.activeArea === 'TREINADOR_AVULSO';
  const ctId = resolveActiveCtId(opts.activeContextId, opts.activeArea, opts.memberships);
  const matchesCount = shouldSkipMatchCount(opts, ctId) ? 0 : await countBillingMatches(opts.userId, ctId);
  if (ctId) {
    const ctExemption = await loadTargetExemptionState({ ctId });
    return buildCtBillingState(opts, matchesCount, ctExemption);
  }

  const clubBilling = await resolveClubLinkedAthleteBilling({
    userId: opts.userId, activeContextId: opts.activeContextId, activeArea: opts.activeArea,
    personalMatchesCount: matchesCount, userCreatedAt: opts.createdAt,
    userBillingExempt: opts.userBillingExempt, playerId: opts.playerId,
  });
  if (clubBilling) return clubBilling;

  const coachBilling = await resolveCoachLinkedAthleteBilling({
    userId: opts.userId, activeArea: opts.activeArea, personalMatchesCount: matchesCount,
    userCreatedAt: opts.createdAt, userBillingExempt: opts.userBillingExempt, playerId: opts.playerId,
  });
  if (coachBilling) return coachBilling;

  const guardianBilling = await resolveGuardianLinkedAthleteBilling({
    activeArea: opts.activeArea, playerId: opts.playerId, userBillingExempt: opts.userBillingExempt,
    personalMatchesCount: matchesCount, userCreatedAt: opts.createdAt,
  });
  if (guardianBilling) return guardianBilling;

  return resolvePersonalFallback(opts, matchesCount, isParticular);
}
