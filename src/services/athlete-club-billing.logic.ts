import { calculateBillingState } from '@/core/billing/quota-engine.logic';
import { isCtBillingExemptActive } from '@/domain/billing-exempt-rules';
import { hasPersonalActiveSubscription } from './ct-billing-guard';
import { loadTargetExemptionState, type TargetExemptionState } from './billing-exemption-eval.service';
import { findClubLinksForAthleteUser } from './athlete-club-billing-queries.logic';
import type { BillingAccountState } from '@/types/billing';

function buildPersonalFallbackState(
  opts: { personalMatchesCount?: number; userCreatedAt?: Date; trialBlockedByExemption?: boolean },
  notice: 'CLUB_CLOSED' | 'CLUB_SUSPENDED' | 'CLUB_EXPIRED',
  clubName: string | null,
): BillingAccountState {
  const personalState = calculateBillingState({
    activeArea: 'ATLETA', activeContextId: null, hasActivePaidPlan: false,
    trialBlockedByExemption: opts.trialBlockedByExemption ?? false,
    matchesCount: opts.personalMatchesCount ?? 0, accountCreatedAt: opts.userCreatedAt ?? new Date(),
  });
  return { ...personalState, linkedEntityNotice: notice, linkedEntityName: clubName };
}

function resolvePersonalExemptionIfActive(
  userEx: TargetExemptionState,
  opts: { userBillingExempt?: boolean; personalMatchesCount?: number; userCreatedAt?: Date },
): BillingAccountState | null {
  const hasUserPolicy = Boolean(userEx.accessEvaluation || userEx.trialBlockedByExemption);
  if (!userEx.accessEvaluation?.active && (hasUserPolicy || !opts.userBillingExempt)) return null;
  return calculateBillingState({
    activeArea: 'ATLETA', activeContextId: null, isBillingExempt: !hasUserPolicy && Boolean(opts.userBillingExempt),
    accessExemption: userEx.accessEvaluation, trialBlockedByExemption: userEx.trialBlockedByExemption,
    matchesCount: opts.personalMatchesCount ?? 0, accountCreatedAt: opts.userCreatedAt ?? new Date(),
  });
}

export async function resolveClubLinkedAthleteBilling(opts: {
  userId: string; activeContextId: string | null; activeArea: string | null;
  personalMatchesCount?: number; userCreatedAt?: Date; userBillingExempt?: boolean;
  playerId?: string | null; preloadedUserEx?: TargetExemptionState | null;
}): Promise<BillingAccountState | null> {
  if (opts.activeArea !== 'ATLETA') return null;
  const userEx = opts.preloadedUserEx ?? await loadTargetExemptionState({ userId: opts.userId });
  const directEx = resolvePersonalExemptionIfActive(userEx, opts);
  if (directEx) return directEx;
  if (opts.activeContextId === 'PARTICULAR') return null;

  const normalizedCtId = opts.activeContextId?.startsWith('ct_') ? opts.activeContextId.slice(3) : opts.activeContextId;
  const links = await findClubLinksForAthleteUser(opts.userId, normalizedCtId);
  if (!links || links.length === 0) return null;

  if (await hasPersonalActiveSubscription(opts.userId, 'ATLETA_INDEPENDENTE', opts.playerId)) {
    return {
      status: 'ACTIVE', target: null, planId: null, matchesUsed: 0, matchesLimit: null,
      daysRemaining: null, daysLimit: null, canCreateMatch: true, canAddAthletes: true,
      message: 'Assinatura pessoal ativa.',
    };
  }

  const fallbackOpts = { ...opts, trialBlockedByExemption: userEx.trialBlockedByExemption };
  const states = await Promise.all(links.map(async ({ ct }) => {
    if (ct.status === 'SUSPENDED') {
      const notice = (ct as { closureStatus?: string }).closureStatus === 'APPROVED'
        ? 'CLUB_CLOSED'
        : 'CLUB_SUSPENDED';
      return buildPersonalFallbackState(fallbackOpts, notice, ct.name ?? null);
    }

    const latestSub = ct.subscriptions?.[0];
    const ctEx = await loadTargetExemptionState({ ctId: ct.id });
    const hasPolicy = Boolean(ctEx.accessEvaluation || ctEx.trialBlockedByExemption);
    const clubState = calculateBillingState({
      activeArea: 'GESTOR',
      activeContextId: ct.id,
      isBillingExempt: hasPolicy ? false : isCtBillingExemptActive(ct),
      accessExemption: ctEx.accessEvaluation,
      trialBlockedByExemption: ctEx.trialBlockedByExemption,
      hasActivePaidPlan: latestSub?.status === 'ACTIVE',
      subscriptionStatus: latestSub?.status ?? null,
      pastDueSince: latestSub?.pastDueSince ?? null,
      matchesCount: ctEx.accessEvaluation?.matchesUsed ?? 0,
      accountCreatedAt: ct.createdAt,
    });

    if (!clubState.canCreateMatch) {
      return buildPersonalFallbackState(fallbackOpts, 'CLUB_EXPIRED', ct.name ?? null);
    }
    if (clubState.status === 'FREE_TRIAL' || clubState.status === 'LAST_FREE') {
      return { ...clubState, target: 'ATLETA_INDEPENDENTE' as const };
    }
    return clubState;
  }));

  return states.find((s) => s.canCreateMatch) ?? states[0];
}
