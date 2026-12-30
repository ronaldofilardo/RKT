import { describeExemptionPolicy } from '@/core/billing/exemption-summary.logic';
import {
  GRANTED_GUARDIAN_PLAN_LABELS,
  isGrantedGuardianPlanTier,
  type ExemptionTargetType,
} from '@/core/billing/exemption-policy.types';
import type { GrantExemptionInput } from '@/schemas/billing-exemption';
import type { ExemptionFormState } from './exemption-form-fields';

export const INITIAL_EXEMPTION_FORM: ExemptionFormState = {
  timeEnabled: true, autoRenew: true, maxCycles: '',
  matchesEnabled: false, matchLimit: '', combineMode: 'OR',
  grantedPlanTier: '',
  discountEnabled: false, discountMode: 'PERCENT', discountValue: '', durationCycles: '',
  reasonCode: 'COURTESY', notes: '',
};

export function buildExemptionSummaryFromForm(form: ExemptionFormState): string {
  const numVal = Number(form.discountValue) || 0;
  const effectiveCombine = form.timeEnabled && form.matchesEnabled ? form.combineMode : 'OR';
  const base = describeExemptionPolicy({
    timeEnabled: form.timeEnabled,
    cycleDays: 30,
    autoRenew: effectiveCombine === 'AND' ? false : form.autoRenew,
    maxCycles: form.maxCycles ? Number(form.maxCycles) : null,
    matchesEnabled: form.matchesEnabled,
    matchLimit: form.matchLimit ? Number(form.matchLimit) : null,
    combineMode: effectiveCombine,
    discountEnabled: form.discountEnabled,
    discountPercent: form.discountEnabled && form.discountMode === 'PERCENT' ? (numVal || null) : null,
    discountFixedCents: form.discountEnabled && form.discountMode === 'FIXED' ? (Math.round(numVal * 100) || null) : null,
    durationCycles: form.durationCycles ? Number(form.durationCycles) : null,
  });
  if ((form.timeEnabled || form.matchesEnabled) && isGrantedGuardianPlanTier(form.grantedPlanTier)) {
    return `Plano ${GRANTED_GUARDIAN_PLAN_LABELS[form.grantedPlanTier]} · ${base}`;
  }
  return base;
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
        autoRenew: form.timeEnabled && form.matchesEnabled && form.combineMode === 'AND' ? false : form.autoRenew,
        maxCycles: form.maxCycles ? Number(form.maxCycles) : null,
        matchesEnabled: form.matchesEnabled,
        matchLimit: form.matchLimit ? Number(form.matchLimit) : null,
        combineMode: form.timeEnabled && form.matchesEnabled ? form.combineMode : 'OR',
        grantedPlanTier: isGrantedGuardianPlanTier(form.grantedPlanTier) ? form.grantedPlanTier : null,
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
