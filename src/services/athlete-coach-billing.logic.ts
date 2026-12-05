import { prisma } from '@/lib/prisma';
import { calculateBillingState } from '@/core/billing/quota-engine.logic';
import { hasPersonalActiveSubscription } from './ct-billing-guard';
import type { BillingAccountState } from '@/types/billing';

export async function getLatestPersonalSubscription(userId: string) {
  if (typeof prisma.subscription?.findFirst !== 'function') return null;
  return prisma.subscription.findFirst({
    where: { userId, ctId: null, status: { in: ['ACTIVE', 'PAST_DUE', 'CANCELED', 'INACTIVE'] } },
    orderBy: { updatedAt: 'desc' },
    select: { status: true, pastDueSince: true },
  });
}

/**
 * Resolve o estado de billing para atleta vinculado a Treinador Particular (CoachAthleteLink).
 * Enquanto o treinador estiver ativo/em trial, o atleta herda acesso.
 * Se o treinador cancelar/expirar, o atleta mantém sua conta pessoal (gratuita/paga) com aviso.
 */
export async function resolveCoachLinkedAthleteBilling(opts: {
  userId: string;
  activeArea: string | null;
  personalMatchesCount: number;
  userCreatedAt: Date;
  userBillingExempt?: boolean;
}): Promise<BillingAccountState | null> {
  if (opts.activeArea !== 'ATLETA') return null;
  if (opts.userBillingExempt) {
    return {
      status: 'EXEMPT', target: 'ATLETA_INDEPENDENTE', planId: null, matchesUsed: opts.personalMatchesCount,
      matchesLimit: null, daysRemaining: null, daysLimit: null, canCreateMatch: true, canAddAthletes: true,
      message: 'Conta isenta de cobrança.',
    };
  }
  if (typeof prisma.coachAthleteLink?.findMany !== 'function') return null;

  const links = await prisma.coachAthleteLink.findMany({
    where: { status: 'ACTIVE', player: { userId: opts.userId } },
    select: {
      coach: {
        select: {
          id: true,
          name: true,
          billingExempt: true,
          createdAt: true,
          subscriptions: {
            where: { ctId: null, status: { in: ['ACTIVE', 'PAST_DUE', 'CANCELED', 'INACTIVE'] } },
            orderBy: { updatedAt: 'desc' },
            select: { status: true, pastDueSince: true },
            take: 1,
          },
        },
      },
    },
  });

  if (links.length === 0) return null;

  if (await hasPersonalActiveSubscription(opts.userId)) {
    return {
      status: 'ACTIVE', target: null, planId: null, matchesUsed: 0, matchesLimit: null,
      daysRemaining: null, daysLimit: null, canCreateMatch: true, canAddAthletes: true,
      message: 'Assinatura pessoal ativa.',
    };
  }

  for (const { coach } of links) {
    const latestSub = coach.subscriptions[0];
    const coachMatches = typeof prisma.match?.count === 'function'
      ? await prisma.match.count({ where: { createdByUserId: coach.id, ctId: null, deletedAt: null } })
      : 0;
    const coachBilling = calculateBillingState({
      activeArea: 'TREINADOR_AVULSO',
      activeContextId: 'PARTICULAR',
      isBillingExempt: Boolean(coach.billingExempt),
      hasActivePaidPlan: latestSub?.status === 'ACTIVE',
      subscriptionStatus: latestSub?.status ?? null,
      pastDueSince: latestSub?.pastDueSince ?? null,
      matchesCount: coachMatches,
      accountCreatedAt: coach.createdAt,
    });
    if (coachBilling.canCreateMatch) {
      return {
        status: 'ACTIVE', target: 'ATLETA_INDEPENDENTE', planId: null, matchesUsed: 0,
        matchesLimit: null, daysRemaining: null, daysLimit: null, canCreateMatch: true,
        canAddAthletes: true, linkedEntityNotice: 'COACH_ACTIVE', linkedEntityName: coach.name,
        message: `Acesso liberado pelo vínculo com seu treinador particular (${coach.name}).`,
      };
    }
  }

  const firstCoach = links[0].coach;
  const firstSubStatus = firstCoach.subscriptions[0]?.status;
  const notice = firstSubStatus === 'CANCELED' || firstSubStatus === 'INACTIVE' ? 'COACH_CANCELED' : 'COACH_EXPIRED';
  const personalState = calculateBillingState({
    activeArea: 'ATLETA',
    activeContextId: null,
    hasActivePaidPlan: false,
    matchesCount: opts.personalMatchesCount,
    accountCreatedAt: opts.userCreatedAt,
  });

  return {
    ...personalState,
    linkedEntityNotice: notice,
    linkedEntityName: firstCoach.name,
  };
}
