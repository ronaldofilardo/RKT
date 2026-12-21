import { BILLING_PLANS } from './billing-plans';
import type { BillingTarget, PlanDefinition } from '@/types/billing';

export function resolvePlanTarget(
  planTier: string,
  plans: PlanDefinition[] = BILLING_PLANS,
): BillingTarget | null {
  const found = plans.find((p) => p.id === planTier);
  if (found) return found.target;
  if (planTier.startsWith('COACH_')) return 'TREINADOR_PARTICULAR';
  if (planTier.startsWith('ATLETA_')) return 'ATLETA_INDEPENDENTE';
  if (planTier.startsWith('CT_')) return 'GESTOR_CT';
  if (planTier.startsWith('RESPONSAVEL_') || planTier === 'FAMILY') return 'RESPONSAVEL';
  return null;
}

/**
 * Regra de cobertura hierárquica PF (Opção A + Responsável):
 * - TREINADOR_PARTICULAR (COACH_START/COACH_PRO) cobre TREINADOR_PARTICULAR, ATLETA_INDEPENDENTE e RESPONSAVEL.
 * - RESPONSAVEL (RESPONSAVEL_PRO/FAMILY) cobre apenas RESPONSAVEL.
 * - ATLETA_INDEPENDENTE (ATLETA_PRO) cobre apenas ATLETA_INDEPENDENTE.
 * - GESTOR_CT não cobre assinaturas pessoais.
 */
export function doesPlanCoverTarget(
  planTier: string,
  requiredTarget: BillingTarget,
  plans: PlanDefinition[] = BILLING_PLANS,
): boolean {
  const planTarget = resolvePlanTarget(planTier, plans);
  if (!planTarget || planTarget === 'GESTOR_CT') return false;
  if (requiredTarget === 'GESTOR_CT') return false;
  if (planTarget === 'TREINADOR_PARTICULAR') return true;
  if (planTarget === 'RESPONSAVEL') return requiredTarget === 'RESPONSAVEL';
  return requiredTarget === 'ATLETA_INDEPENDENTE';
}
