import { calculateBillingState } from '@/core/billing/quota-engine.logic';
import { evaluateDelinquencyStage } from '@/domain/delinquency-rules';
import { hasPersonalActiveSubscription } from './ct-billing-guard';
import { loadTargetExemptionState, type TargetExemptionState } from './billing-exemption-eval.service';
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

async function isCoachSubscriptionWritable(coach: {
  id?: string;
  billingExempt?: boolean;
  subscriptions: Array<{ status: string; pastDueSince: Date | null }>;
}): Promise<boolean> {
  if (coach.id) {
    const coachEx = await loadTargetExemptionState({ userId: coach.id });
    if (coachEx.accessEvaluation?.active) return true;
    if (coachEx.accessEvaluation || coachEx.trialBlockedByExemption) {
      // Existe política explícita (expirada/revogada): não usar fallback legado.
    } else if (coach.billingExempt) {
      return true;
    }
  } else if (coach.billingExempt) {
    return true;
  }
  const sub = coach.subscriptions[0];
  if (!sub) return false;
  if (sub.status === 'ACTIVE') return true;
  if (sub.status === 'PAST_DUE') return evaluateDelinquencyStage(sub.pastDueSince).stage === 'GRACE_D0_D5';
  return false;
}

/**
 * Resolve o estado de billing para atleta vinculado a Treinador Particular.
 * Apenas treinador isento ativo, pagante ativo ou em carência D0-D5 concede acesso ao atleta.
 */
export async function resolveCoachLinkedAthleteBilling(opts: {
  userId: string;
  activeArea: string | null;
  personalMatchesCount: number;
  userCreatedAt: Date;
  userBillingExempt?: boolean;
  playerId?: string | null;
  preloadedUserEx?: TargetExemptionState | null;
}): Promise<BillingAccountState | null> {
  if (opts.activeArea !== 'ATLETA') return null;
  const userEx = opts.preloadedUserEx ?? await loadTargetExemptionState({ userId: opts.userId });
  const hasUserPolicy = Boolean(userEx.accessEvaluation || userEx.trialBlockedByExemption);
  if (userEx.accessEvaluation?.active || (!hasUserPolicy && opts.userBillingExempt)) {
    return calculateBillingState({
      activeArea: 'ATLETA', activeContextId: null,
      isBillingExempt: !hasUserPolicy && Boolean(opts.userBillingExempt),
      accessExemption: userEx.accessEvaluation, trialBlockedByExemption: userEx.trialBlockedByExemption,
      matchesCount: opts.personalMatchesCount, accountCreatedAt: opts.userCreatedAt,
    });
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

  const writableChecks = await Promise.all(links.map((l) => isCoachSubscriptionWritable(l.coach)));
  const activeIdx = writableChecks.findIndex(Boolean);
  if (activeIdx >= 0) return buildCoachActiveState(links[activeIdx].coach.name);

  const coachWithEndedSub = links.find(({ coach }) => coach.subscriptions.length > 0);
  if (!coachWithEndedSub) return null;

  const firstSubStatus = coachWithEndedSub.coach.subscriptions[0]?.status;
  const notice = firstSubStatus === 'CANCELED' || firstSubStatus === 'INACTIVE' ? 'COACH_CANCELED' : 'COACH_EXPIRED';
  const personalState = calculateBillingState({
    activeArea: 'ATLETA', activeContextId: null, hasActivePaidPlan: false,
    trialBlockedByExemption: userEx.trialBlockedByExemption,
    matchesCount: opts.personalMatchesCount, accountCreatedAt: opts.userCreatedAt,
  });

  return { ...personalState, linkedEntityNotice: notice, linkedEntityName: coachWithEndedSub.coach.name };
}
