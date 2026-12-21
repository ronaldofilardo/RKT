import type { BillingAccountState } from '@/types/billing';
import { buildDelinquencyBillingState } from './delinquency-state.logic';
import { resolveBillingTarget, type QuotaEvaluationInput } from './billing-target.logic';

export { resolveBillingTarget, type QuotaEvaluationInput };

const MS_PER_DAY = 1000 * 60 * 60 * 24;
const CT_TRIAL_DAYS = 30;
const PERSONAL_TRIAL_MATCHES = 3;

function buildExemptOrInternalState(input: QuotaEvaluationInput): BillingAccountState | null {
  if (input.isBillingExempt) {
    return {
      status: 'EXEMPT', target: resolveBillingTarget(input), planId: null,
      matchesUsed: input.matchesCount, matchesLimit: null, daysRemaining: null, daysLimit: null,
      canCreateMatch: true, canAddAthletes: true, message: 'Clube ou academia isento de cobrança.',
    };
  }
  if (input.activeArea === 'ESPECTADOR' || (input.activeArea === 'RESPONSAVEL' && !input.canOperate)) {
    const label = input.activeArea === 'RESPONSAVEL' ? 'Responsável' : 'Espectador';
    return {
      status: 'EXEMPT', target: null, planId: null,
      matchesUsed: input.matchesCount, matchesLimit: null, daysRemaining: null, daysLimit: null,
      canCreateMatch: false, canAddAthletes: false, message: `Conta gratuita de ${label}.`,
    };
  }
  if (input.role === 'ADMIN' || input.role === 'SUPORTE' || input.activeArea === 'ADMIN' || input.activeArea === 'SUPORTE') {
    return {
      status: 'ACTIVE', target: null, planId: null,
      matchesUsed: input.matchesCount, matchesLimit: null, daysRemaining: null, daysLimit: null,
      canCreateMatch: true, canAddAthletes: true, message: 'Acesso administrativo ilimitado.',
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

  if (target === 'GESTOR_CT') {
    const created = new Date(input.accountCreatedAt).getTime();
    const current = (input.now || new Date()).getTime();
    const daysRemaining = Math.max(0, CT_TRIAL_DAYS - Math.floor((current - created) / MS_PER_DAY));
    if (daysRemaining <= 0) {
      return {
        status: 'EXPIRED', target, planId: null, matchesUsed: input.matchesCount,
        matchesLimit: null, daysRemaining: 0, daysLimit: CT_TRIAL_DAYS, canCreateMatch: false,
        canAddAthletes: false, message: 'Período de degustação de 30 dias encerrado.',
      };
    }
    return {
      status: daysRemaining === 1 ? 'LAST_FREE' : 'FREE_TRIAL', target, planId: null,
      matchesUsed: input.matchesCount, matchesLimit: null, daysRemaining, daysLimit: CT_TRIAL_DAYS,
      canCreateMatch: true, canAddAthletes: true,
      message: daysRemaining === 1 ? 'Último dia de degustação gratuita.' : `Restam ${daysRemaining} dias de teste.`,
    };
  }

  const used = input.matchesCount;
  if (used >= PERSONAL_TRIAL_MATCHES) {
    return {
      status: 'EXPIRED', target, planId: null, matchesUsed: used, matchesLimit: PERSONAL_TRIAL_MATCHES,
      daysRemaining: null, daysLimit: null, canCreateMatch: false, canAddAthletes: false,
      message: 'Degustação de 3 partidas encerrada. Modo consulta ativo.',
    };
  }
  return {
    status: used === PERSONAL_TRIAL_MATCHES - 1 ? 'LAST_FREE' : 'FREE_TRIAL',
    target, planId: null, matchesUsed: used, matchesLimit: PERSONAL_TRIAL_MATCHES,
    daysRemaining: null, daysLimit: null, canCreateMatch: true, canAddAthletes: true,
    message: used === PERSONAL_TRIAL_MATCHES - 1 ? 'Atenção: esta é a sua última partida livre.' : `Partidas gratuitas: ${used} de ${PERSONAL_TRIAL_MATCHES} usadas.`,
  };
}
