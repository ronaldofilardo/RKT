import { prisma } from '@/lib/prisma';
import { calculateBillingState } from '@/core/billing/quota-engine.logic';
import { isCtBillingExemptActive } from '@/domain/billing-exempt-rules';
import { hasPersonalActiveSubscription } from './ct-billing-guard';
import type { BillingAccountState } from '@/types/billing';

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
}): Promise<BillingAccountState | null> {
  if (opts.userBillingExempt && opts.activeArea === 'ATLETA') {
    return {
      status: 'EXEMPT', target: 'ATLETA_INDEPENDENTE', planId: null,
      matchesUsed: opts.personalMatchesCount ?? 0, matchesLimit: null, daysRemaining: null, daysLimit: null,
      canCreateMatch: true, canAddAthletes: true, message: 'Conta isenta de cobrança.',
    };
  }
  if (opts.activeContextId === 'PARTICULAR') return null;
  if (opts.activeArea !== 'ATLETA') return null;
  if (typeof prisma.playerCT?.findMany !== 'function') return null;

  const links = await prisma.playerCT.findMany({
    where: {
      OR: [{ status: 'ACTIVE' }, { status: 'ENDED', ct: { closureStatus: 'APPROVED' } }],
      player: { userId: opts.userId },
      ...(opts.activeContextId ? { ctId: opts.activeContextId } : {}),
    },
    select: {
      ct: {
        select: {
          id: true,
          name: true,
          createdAt: true,
          status: true,
          closureStatus: true,
          billingExempt: true,
          billingExemptRevokedAt: true,
          subscriptions: { where: { status: 'ACTIVE' }, select: { id: true }, take: 1 },
        },
      },
    },
  });

  if (links.length === 0) return null;

  const hasPersonal = await hasPersonalActiveSubscription(opts.userId);
  if (hasPersonal) {
    return {
      status: 'ACTIVE',
      target: null,
      planId: null,
      matchesUsed: 0,
      matchesLimit: null,
      daysRemaining: null,
      daysLimit: null,
      canCreateMatch: true,
      canAddAthletes: true,
      message: 'Assinatura pessoal ativa.',
    };
  }

  const states = links.map(({ ct }) => {
    if (ct.status === 'SUSPENDED') {
      const personalState = calculateBillingState({
        activeArea: 'ATLETA',
        activeContextId: null,
        hasActivePaidPlan: false,
        matchesCount: opts.personalMatchesCount ?? 0,
        accountCreatedAt: opts.userCreatedAt ?? new Date(),
      });
      return {
        ...personalState,
        linkedEntityNotice: (ct as { closureStatus?: string }).closureStatus === 'APPROVED'
          ? ('CLUB_CLOSED' as const)
          : ('CLUB_SUSPENDED' as const),
        linkedEntityName: ct.name ?? null,
      };
    }
    const clubState = calculateBillingState({
      activeArea: 'GESTOR',
      activeContextId: ct.id,
      isBillingExempt: isCtBillingExemptActive(ct),
      hasActivePaidPlan: ct.subscriptions.length > 0,
      matchesCount: 0,
      accountCreatedAt: ct.createdAt,
    });
    if (!clubState.canCreateMatch) {
      return {
        ...clubState,
        target: 'ATLETA_INDEPENDENTE' as const,
        linkedEntityNotice: 'CLUB_EXPIRED' as const,
        linkedEntityName: ct.name ?? null,
      };
    }
    return clubState;
  });

  const writable = states.find((s) => s.canCreateMatch);
  return writable ?? states[0];
}
