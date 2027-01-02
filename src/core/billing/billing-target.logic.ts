import type { BillingTarget } from '@/types/billing';
import { isGrantedGuardianPlanTier, type AccessGrantEvaluation } from './exemption-policy.types';

export interface QuotaEvaluationInput {
  role?: string;
  activeContextId?: string | null;
  activeArea?: string | null;
  isLinkedToPayingEntity?: boolean;
  isBillingExempt?: boolean;
  accessExemption?: AccessGrantEvaluation | null;
  trialBlockedByExemption?: boolean;
  hasActivePaidPlan?: boolean;
  canOperate?: boolean;
  subscriptionStatus?: string | null;
  pastDueSince?: Date | string | null;
  matchesCount: number;
  accountCreatedAt: Date | string;
  now?: Date;
}

const FREE_OR_INTERNAL_AREAS = new Set(['ADMIN', 'SUPORTE']);

export function resolveBillingTarget(
  input: Pick<QuotaEvaluationInput, 'role' | 'activeContextId' | 'activeArea' | 'canOperate'>,
): BillingTarget | null {
  if (input.activeArea === 'RESPONSAVEL' || input.activeContextId === 'RESPONSAVEL') {
    return 'RESPONSAVEL';
  }
  if (input.activeArea && FREE_OR_INTERNAL_AREAS.has(input.activeArea)) return null;
  if (input.role === 'ADMIN' || input.role === 'SUPORTE') return null;

  if (input.activeArea === 'ANOTADOR' || input.activeArea === 'ATLETA') {
    return 'ATLETA_INDEPENDENTE';
  }
  if (input.activeArea === 'TREINADOR_AVULSO' || input.activeArea === 'TREINADOR') {
    return 'TREINADOR_PARTICULAR';
  }
  if (input.activeArea === 'GESTOR' || input.activeArea === 'TREINADOR_CLUBE') {
    return 'GESTOR_CT';
  }
  if (input.activeContextId === 'PARTICULAR') return 'TREINADOR_PARTICULAR';
  if (input.activeContextId) return 'GESTOR_CT';
  return 'ATLETA_INDEPENDENTE';
}

export function hasEligibleAccessExemption(input: QuotaEvaluationInput): boolean {
  const ex = input.accessExemption;
  if (!ex || (!ex.active && !ex.cycleQuotaReached)) return false;
  if (input.canOperate === false) {
    return isGrantedGuardianPlanTier(ex.grantedPlanTier);
  }
  return true;
}
