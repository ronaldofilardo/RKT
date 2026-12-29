import { describeExemptionPolicy } from '@/core/billing/exemption-summary.logic';
import type { GrantExemptionInput } from '@/schemas/billing-exemption';
import type { ExemptionFormState } from './exemption-form-fields';
import type { ExemptionTargetType } from '@/core/billing/exemption-policy.types';

export function buildExemptionSummaryFromForm(form: ExemptionFormState): string {
  const numVal = Number(form.discountValue) || 0;
  return describeExemptionPolicy({
    timeEnabled: form.timeEnabled,
    cycleDays: 30,
    autoRenew: form.autoRenew,
    maxCycles: form.maxCycles ? Number(form.maxCycles) : null,
    matchesEnabled: form.matchesEnabled,
    matchLimit: form.matchLimit ? Number(form.matchLimit) : null,
    discountEnabled: form.discountEnabled,
    discountPercent: form.discountEnabled && form.discountMode === 'PERCENT' ? (numVal || null) : null,
    discountFixedCents: form.discountEnabled && form.discountMode === 'FIXED' ? (Math.round(numVal * 100) || null) : null,
    durationCycles: form.durationCycles ? Number(form.durationCycles) : null,
  });
}

export function buildGrantExemptionPayload(
  targetType: ExemptionTargetType,
  targetId: string,
  form: ExemptionFormState,
): GrantExemptionInput {
  return {
    targetType,
    targetId,
    reasonCode: form.reasonCode,
    notes: form.notes || undefined,
    ...(form.timeEnabled || form.matchesEnabled ? {
      accessGrant: {
        timeEnabled: form.timeEnabled,
        cycleDays: 30,
        autoRenew: form.autoRenew,
        maxCycles: form.maxCycles ? Number(form.maxCycles) : null,
        matchesEnabled: form.matchesEnabled,
        matchLimit: form.matchLimit ? Number(form.matchLimit) : null,
      },
    } : {}),
    ...(form.discountEnabled ? {
      feeDiscount: {
        discountPercent: form.discountMode === 'PERCENT' ? Number(form.discountValue) : null,
        discountFixedCents: form.discountMode === 'FIXED' ? Math.round(Number(form.discountValue) * 100) : null,
        durationCycles: form.durationCycles ? Number(form.durationCycles) : null,
      },
    } : {}),
  };
}
