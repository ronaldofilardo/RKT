import { BILLING_PLANS } from './billing-plans';
import type { BillingTarget, PlanDefinition, PlanTier } from '@/types/billing';

const RECOMMENDED_PLAN_BY_TARGET: Record<BillingTarget, PlanTier> = {
  ATLETA_INDEPENDENTE: 'ATLETA_PRO',
  TREINADOR_PARTICULAR: 'COACH_PRO',
  RESPONSAVEL: 'FAMILY',
  GESTOR_CT: 'CT_PERFORMANCE',
};

export function getRecommendedPlanIdForTarget(
  target: BillingTarget | null,
  plans: PlanDefinition[],
): PlanTier | null {
  if (!target) return null;
  const preferred = RECOMMENDED_PLAN_BY_TARGET[target];
  if (plans.some((plan) => plan.id === preferred && plan.target === target)) {
    return preferred;
  }
  return plans.find((plan) => plan.target === target)?.id ?? null;
}

export function resolveSelectedPlanId(
  target: BillingTarget | null,
  currentPlanId: PlanTier | null,
  plans: PlanDefinition[] = BILLING_PLANS,
): PlanTier {
  const validPlans = target ? plans.filter((plan) => plan.target === target) : plans;
  if (currentPlanId && validPlans.some((plan) => plan.id === currentPlanId)) {
    return currentPlanId;
  }
  return getRecommendedPlanIdForTarget(target, validPlans) ?? validPlans[0]?.id ?? 'ATLETA_PRO';
}
