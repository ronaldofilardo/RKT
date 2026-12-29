import { computeDiscountedValue } from '@/core/billing/exemption-summary.logic';
import { loadTargetExemptionState } from '@/services/billing-exemption-eval.service';

export async function hasActiveFeeDiscountForTarget(
  target: { ctId?: string | null; userId?: string | null },
): Promise<boolean> {
  const state = await loadTargetExemptionState(target);
  return Boolean(state.feeDiscount);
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
