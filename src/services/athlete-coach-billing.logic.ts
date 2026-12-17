import { calculateBillingState } from '@/core/billing/quota-engine.logic';
import { hasPersonalActiveSubscription } from './ct-billing-guard';
import {
  countCoachPersonalMatchesMap,
  findActiveCoachLinksForUser,
  getLatestPersonalSubscription,
} from './athlete-coach-billing-queries.logic';
import type { BillingAccountState } from '@/types/billing';

export { getLatestPersonalSubscription };

function buildCoachActiveState(coachName: string): BillingAccountState {
  return {
    status: 'ACTIVE', target: 'ATLETA_INDEPENDENTE', planId: null, matchesUsed: 0,
    matchesLimit: null, daysRemaining: null, daysLimit: null, canCreateMatch: true,
    canAddAthletes: true, linkedEntityNotice: 'COACH_ACTIVE', linkedEntityName: coachName,
    message: `Acesso liberado pelo vínculo com seu treinador particular (${coachName}).`,
  };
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
  const links = await findActiveCoachLinksForUser(opts.userId);
  if (!links || links.length === 0) return null;

  if (await hasPersonalActiveSubscription(opts.userId)) {
    return {
      status: 'ACTIVE', target: null, planId: null, matchesUsed: 0, matchesLimit: null,
      daysRemaining: null, daysLimit: null, canCreateMatch: true, canAddAthletes: true,
      message: 'Assinatura pessoal ativa.',
    };
  }

  // Short-circuit sem query de partidas quando algum treinador já é isento ou assinante ativo.
  const directlyActive = links.find(
    ({ coach }) => Boolean(coach.billingExempt) || coach.subscriptions[0]?.status === 'ACTIVE',
  );
  if (directlyActive) return buildCoachActiveState(directlyActive.coach.name);

  const coachCounts = await countCoachPersonalMatchesMap(links.map(({ coach }) => coach.id));
  for (const { coach } of links) {
    const latestSub = coach.subscriptions[0];
    const coachBilling = calculateBillingState({
      activeArea: 'TREINADOR_AVULSO',
      activeContextId: 'PARTICULAR',
      isBillingExempt: false,
      hasActivePaidPlan: false,
      subscriptionStatus: latestSub?.status ?? null,
      pastDueSince: latestSub?.pastDueSince ?? null,
      matchesCount: coachCounts.get(coach.id) ?? 0,
      accountCreatedAt: coach.createdAt,
    });
    if (coachBilling.canCreateMatch) return buildCoachActiveState(coach.name);
  }

  const firstCoach = links[0].coach;
  const firstSubStatus = firstCoach.subscriptions[0]?.status;
  const notice = firstSubStatus === 'CANCELED' || firstSubStatus === 'INACTIVE' ? 'COACH_CANCELED' : 'COACH_EXPIRED';
  const personalState = calculateBillingState({
    activeArea: 'ATLETA', activeContextId: null, hasActivePaidPlan: false,
    matchesCount: opts.personalMatchesCount, accountCreatedAt: opts.userCreatedAt,
  });

  return { ...personalState, linkedEntityNotice: notice, linkedEntityName: firstCoach.name };
}
