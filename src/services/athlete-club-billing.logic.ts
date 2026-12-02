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
}): Promise<BillingAccountState | null> {
  if (opts.activeContextId === 'PARTICULAR') return null;
  if (opts.activeArea !== 'ATLETA') return null;
  if (typeof prisma.playerCT?.findMany !== 'function') return null;

  const links = await prisma.playerCT.findMany({
    where: {
      status: 'ACTIVE',
      player: { userId: opts.userId },
      ...(opts.activeContextId ? { ctId: opts.activeContextId } : {}),
    },
    select: {
      ct: {
        select: {
          id: true,
          createdAt: true,
          status: true,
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
      return {
        status: 'EXPIRED' as const,
        target: 'GESTOR_CT' as const,
        planId: null,
        matchesUsed: 0,
        matchesLimit: null,
        daysRemaining: 0,
        daysLimit: 30,
        canCreateMatch: false,
        canAddAthletes: false,
        message: 'Clube suspenso ou sem plano ativo. Use sua conta pessoal para continuar.',
      };
    }
    return calculateBillingState({
      activeArea: 'GESTOR',
      activeContextId: ct.id,
      isBillingExempt: isCtBillingExemptActive(ct),
      hasActivePaidPlan: ct.subscriptions.length > 0,
      matchesCount: 0,
      accountCreatedAt: ct.createdAt,
    });
  });

  const writable = states.find((s) => s.canCreateMatch);
  return writable ?? states[0];
}
