import type { BillingAccountState } from '@/types/billing';
import { buildDelinquencyBillingState } from './delinquency-state.logic';
import { hasEligibleAccessExemption, resolveBillingTarget, type QuotaEvaluationInput } from './billing-target.logic';

export { resolveBillingTarget, type QuotaEvaluationInput };

const MS_PER_DAY = 1000 * 60 * 60 * 24;
export const TRIAL_MAX_DAYS = 30;
export const TRIAL_MAX_MATCHES = 3;

function buildExemptOrInternalState(input: QuotaEvaluationInput): BillingAccountState | null {
  const target = resolveBillingTarget(input);
  if (hasEligibleAccessExemption(input) && input.accessExemption) {
    const ex = input.accessExemption;
    const isQuota = Boolean(ex.cycleQuotaReached);
    return {
      status: isQuota ? 'EXPIRED' : (ex.isLastFree ? 'LAST_FREE' : 'EXEMPT'), target, planId: ex.grantedPlanTier ?? null,
      matchesUsed: ex.matchesUsed, matchesLimit: ex.matchesLimit, daysRemaining: ex.daysRemaining, daysLimit: null,
      canCreateMatch: !isQuota, canAddAthletes: !isQuota, exemptionKind: ex.exemptionKind ?? null, message: ex.message,
    };
  }
  if (input.isBillingExempt) {
    return {
      status: 'EXEMPT', target, planId: null, matchesUsed: input.matchesCount, matchesLimit: null,
      daysRemaining: null, daysLimit: null, canCreateMatch: true, canAddAthletes: true,
      message: 'Clube ou academia isento de cobrança.',
    };
  }
  if (input.role === 'ADMIN' || input.role === 'SUPORTE' || input.activeArea === 'ADMIN' || input.activeArea === 'SUPORTE') {
    return {
      status: 'ACTIVE', target: null, planId: null, matchesUsed: input.matchesCount, matchesLimit: null,
      daysRemaining: null, daysLimit: null, canCreateMatch: true, canAddAthletes: true,
      message: 'Acesso administrativo ilimitado.',
    };
  }
  if (input.activeArea === 'RESPONSAVEL' && input.canOperate === false && !input.hasActivePaidPlan) {
    return {
      status: 'EXEMPT', target: 'RESPONSAVEL', planId: null, matchesUsed: input.matchesCount, matchesLimit: null,
      daysRemaining: null, daysLimit: null, canCreateMatch: false, canAddAthletes: false,
      message: 'Conta gratuita de Responsável Legal.',
    };
  }
  return null;
}

export function calculateBillingState(input: QuotaEvaluationInput): BillingAccountState {
  const bypass = buildExemptOrInternalState(input);
  if (bypass) return bypass;

  const target = resolveBillingTarget(input);
  const delinquency = buildDelinquencyBillingState({
    subscriptionStatus: input.subscriptionStatus, pastDueSince: input.pastDueSince,
    target, matchesUsed: input.matchesCount, now: input.now,
  });
  if (delinquency) return delinquency;

  if (input.hasActivePaidPlan || input.isLinkedToPayingEntity) {
    return {
      status: 'ACTIVE', target: null, planId: null, matchesUsed: input.matchesCount,
      matchesLimit: null, daysRemaining: null, daysLimit: null, canCreateMatch: true,
      canAddAthletes: true, message: 'Plano ativo ou vinculado com acesso ilimitado.',
    };
  }

  if (input.trialBlockedByExemption) {
    return {
      status: 'EXPIRED', target, planId: null, matchesUsed: input.matchesCount, matchesLimit: 0,
      daysRemaining: 0, daysLimit: 0, canCreateMatch: false, canAddAthletes: false,
      exemptionKind: 'EXEMPT_ENDED',
      message: 'Sua isenção foi encerrada. Escolha um plano para continuar.',
    };
  }

  const created = new Date(input.accountCreatedAt).getTime();
  const current = (input.now || new Date()).getTime();
  const daysRemaining = Math.max(0, TRIAL_MAX_DAYS - Math.floor((current - created) / MS_PER_DAY));
  const used = input.matchesCount;
  const expiredByMatches = used >= TRIAL_MAX_MATCHES;
  const expiredByDays = daysRemaining <= 0;

  if (expiredByMatches || expiredByDays) {
    const reason = expiredByMatches ? 'limite de 3 partidas atingido' : 'prazo de 30 dias encerrado';
    return {
      status: 'EXPIRED', target, planId: null, matchesUsed: used, matchesLimit: TRIAL_MAX_MATCHES,
      daysRemaining, daysLimit: TRIAL_MAX_DAYS, canCreateMatch: false, canAddAthletes: false,
      message: `Período de teste encerrado (${reason}). Você tem 30 dias para consultar e baixar seus dados.`,
    };
  }

  const isLastFree = used === TRIAL_MAX_MATCHES - 1 || daysRemaining === 1;
  return {
    status: isLastFree ? 'LAST_FREE' : 'FREE_TRIAL',
    target, planId: null, matchesUsed: used, matchesLimit: TRIAL_MAX_MATCHES,
    daysRemaining, daysLimit: TRIAL_MAX_DAYS, canCreateMatch: true, canAddAthletes: true,
    message: isLastFree
      ? `Último acesso gratuito (${used}/${TRIAL_MAX_MATCHES} partidas · ${daysRemaining} dia(s) restante(s)).`
      : `Teste gratuito: ${used}/${TRIAL_MAX_MATCHES} partidas ou ${daysRemaining}/${TRIAL_MAX_DAYS} dias (o que acontecer primeiro).`,
  };
}
