import { computeDiscountedValue } from '@/core/billing/exemption-summary.logic';
import { loadTargetExemptionState } from '@/services/billing-exemption-eval.service';

export async function isTargetBlockedByExemption(
  target: { ctId?: string | null; userId?: string | null },
  legacyExempt: boolean,
): Promise<boolean> {
  const state = await loadTargetExemptionState(target);
  if (state.feeDiscount) return false;
  if (state.accessEvaluation || state.trialBlockedByExemption) {
    // Só bloqueia se há ACCESS_GRANT realmente ativa, renovável e sem limite de partidas (usuário com cota ou expirado pode fazer upgrade).
    return Boolean(state.accessGrant && state.accessGrant.autoRenew && !state.accessGrant.matchesEnabled);
  }
  return legacyExempt;
}

export async function resolveCheckoutDiscount(
  target: { ctId?: string | null; userId?: string | null },
  catalogValue: number,
): Promise<{ effectiveValue: number; billingExemptionId: string | null }> {
  const state = await loadTargetExemptionState(target);
  if (!state.feeDiscount) {
    return { effectiveValue: catalogValue, billingExemptionId: null };
  }
  const effectiveValue = computeDiscountedValue(catalogValue, state.feeDiscount);
  return { effectiveValue, billingExemptionId: state.feeDiscount.id };
}
