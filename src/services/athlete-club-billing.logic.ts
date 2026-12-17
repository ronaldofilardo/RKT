import { calculateBillingState } from '@/core/billing/quota-engine.logic';
import { isCtBillingExemptActive } from '@/domain/billing-exempt-rules';
import { hasPersonalActiveSubscription } from './ct-billing-guard';
import { findClubLinksForAthleteUser } from './athlete-club-billing-queries.logic';
import type { BillingAccountState } from '@/types/billing';

function buildPersonalFallbackState(
  opts: { personalMatchesCount?: number; userCreatedAt?: Date },
  notice: 'CLUB_CLOSED' | 'CLUB_SUSPENDED' | 'CLUB_EXPIRED',
  clubName: string | null,
): BillingAccountState {
  const personalState = calculateBillingState({
    activeArea: 'ATLETA',
    activeContextId: null,
    hasActivePaidPlan: false,
    matchesCount: opts.personalMatchesCount ?? 0,
    accountCreatedAt: opts.userCreatedAt ?? new Date(),
  });
  return { ...personalState, linkedEntityNotice: notice, linkedEntityName: clubName };
}

/**
 * Resolve o estado de billing para atleta vinculado a clube(s) via PlayerCT.
 * Retorna null quando o atleta está em contexto PARTICULAR ou não possui vínculo ativo com clube.
 */
export async function resolveClubLinkedAthleteBilling(opts: {
  userId: string;
  activeContextId: string | null;
  activeArea: string | null;
  personalMatchesCount?: number;
  userCreatedAt?: Date;
  userBillingExempt?: boolean;
  playerId?: string | null;
}): Promise<BillingAccountState | null> {
  if (opts.userBillingExempt && opts.activeArea === 'ATLETA') {
    return {
      status: 'EXEMPT', target: 'ATLETA_INDEPENDENTE', planId: null,
      matchesUsed: opts.personalMatchesCount ?? 0, matchesLimit: null, daysRemaining: null, daysLimit: null,
      canCreateMatch: true, canAddAthletes: true, message: 'Conta isenta de cobrança.',
    };
  }
  if (opts.activeContextId === 'PARTICULAR' || opts.activeArea !== 'ATLETA') return null;

  const normalizedCtId = opts.activeContextId?.startsWith('ct_')
    ? opts.activeContextId.slice(3)
    : opts.activeContextId;

  const links = await findClubLinksForAthleteUser(opts.userId, normalizedCtId);
  if (!links || links.length === 0) return null;

  if (await hasPersonalActiveSubscription(opts.userId, 'ATLETA_INDEPENDENTE', opts.playerId)) {
    return {
      status: 'ACTIVE', target: null, planId: null, matchesUsed: 0, matchesLimit: null,
      daysRemaining: null, daysLimit: null, canCreateMatch: true, canAddAthletes: true,
      message: 'Assinatura pessoal ativa.',
    };
  }

  const states = links.map(({ ct }) => {
    if (ct.status === 'SUSPENDED') {
      const notice = (ct as { closureStatus?: string }).closureStatus === 'APPROVED'
        ? 'CLUB_CLOSED'
        : 'CLUB_SUSPENDED';
      return buildPersonalFallbackState(opts, notice, ct.name ?? null);
    }

    const latestSub = ct.subscriptions?.[0];
    const clubState = calculateBillingState({
      activeArea: 'GESTOR',
      activeContextId: ct.id,
      isBillingExempt: isCtBillingExemptActive(ct),
      hasActivePaidPlan: latestSub?.status === 'ACTIVE',
      subscriptionStatus: latestSub?.status ?? null,
      pastDueSince: latestSub?.pastDueSince ?? null,
      matchesCount: 0,
      accountCreatedAt: ct.createdAt,
    });

    if (!clubState.canCreateMatch) {
      return buildPersonalFallbackState(opts, 'CLUB_EXPIRED', ct.name ?? null);
    }
    if (clubState.status === 'FREE_TRIAL' || clubState.status === 'LAST_FREE') {
      return { ...clubState, target: 'ATLETA_INDEPENDENTE' as const };
    }
    return clubState;
  });

  return states.find((s) => s.canCreateMatch) ?? states[0];
}
