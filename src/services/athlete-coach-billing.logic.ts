import { calculateBillingState } from '@/core/billing/quota-engine.logic';
import { evaluateDelinquencyStage } from '@/domain/delinquency-rules';
import { hasPersonalActiveSubscription } from './ct-billing-guard';
import {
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

function isCoachSubscriptionWritable(coach: {
  billingExempt?: boolean;
  subscriptions: Array<{ status: string; pastDueSince: Date | null }>;
}): boolean {
  if (coach.billingExempt) return true;
  const sub = coach.subscriptions[0];
  if (!sub) return false;
  if (sub.status === 'ACTIVE') return true;
  if (sub.status === 'PAST_DUE') {
    return evaluateDelinquencyStage(sub.pastDueSince).stage === 'GRACE_D0_D5';
  }
  return false;
}

/**
 * Resolve o estado de billing para atleta vinculado a Treinador Particular.
 * Apenas treinador isento, pagante ativo ou em carência D0-D5 concede acesso ao atleta.
 */
export async function resolveCoachLinkedAthleteBilling(opts: {
  userId: string;
  activeArea: string | null;
  personalMatchesCount: number;
  userCreatedAt: Date;
  userBillingExempt?: boolean;
  playerId?: string | null;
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

  if (await hasPersonalActiveSubscription(opts.userId, 'ATLETA_INDEPENDENTE', opts.playerId)) {
    return {
      status: 'ACTIVE', target: null, planId: null, matchesUsed: 0, matchesLimit: null,
      daysRemaining: null, daysLimit: null, canCreateMatch: true, canAddAthletes: true,
      message: 'Assinatura pessoal ativa.',
    };
  }

  const activeCoach = links.find(({ coach }) => isCoachSubscriptionWritable(coach));
  if (activeCoach) return buildCoachActiveState(activeCoach.coach.name);

  const coachWithEndedSub = links.find(({ coach }) => coach.subscriptions.length > 0);
  if (!coachWithEndedSub) return null;

  const firstSubStatus = coachWithEndedSub.coach.subscriptions[0]?.status;
  const notice = firstSubStatus === 'CANCELED' || firstSubStatus === 'INACTIVE' ? 'COACH_CANCELED' : 'COACH_EXPIRED';
  const personalState = calculateBillingState({
    activeArea: 'ATLETA', activeContextId: null, hasActivePaidPlan: false,
    matchesCount: opts.personalMatchesCount, accountCreatedAt: opts.userCreatedAt,
  });

  return { ...personalState, linkedEntityNotice: notice, linkedEntityName: coachWithEndedSub.coach.name };
}
