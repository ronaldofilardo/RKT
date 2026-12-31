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

function resolveEffectiveCombine(form: ExemptionFormState) {
  return form.timeEnabled && form.matchesEnabled ? form.combineMode : 'OR';
}

function toOptionalNum(raw: string): number | null {
  return raw ? Number(raw) : null;
}

function resolveDiscountFields(form: ExemptionFormState) {
  if (!form.discountEnabled) return { discountPercent: null, discountFixedCents: null };
  const numVal = Number(form.discountValue) || 0;
  return {
    discountPercent: form.discountMode === 'PERCENT' ? (numVal || null) : null,
    discountFixedCents: form.discountMode === 'FIXED' ? (Math.round(numVal * 100) || null) : null,
  };
}

function buildAccessGrantInput(form: ExemptionFormState): GrantExemptionInput['accessGrant'] {
  if (!form.timeEnabled && !form.matchesEnabled) return undefined;
  const combineMode = resolveEffectiveCombine(form);
  return {
    timeEnabled: form.timeEnabled,
    cycleDays: 30,
    autoRenew: combineMode === 'AND' ? false : form.autoRenew,
    maxCycles: toOptionalNum(form.maxCycles),
    matchesEnabled: form.matchesEnabled,
    matchLimit: toOptionalNum(form.matchLimit),
    combineMode,
    grantedPlanTier: isGrantedGuardianPlanTier(form.grantedPlanTier) ? form.grantedPlanTier : null,
  };
}

function buildFeeDiscountInput(form: ExemptionFormState): GrantExemptionInput['feeDiscount'] {
  if (!form.discountEnabled) return undefined;
  return {
    discountPercent: form.discountMode === 'PERCENT' ? Number(form.discountValue) : null,
    discountFixedCents: form.discountMode === 'FIXED' ? Math.round(Number(form.discountValue) * 100) : null,
    durationCycles: toOptionalNum(form.durationCycles),
  };
}

export function buildExemptionSummaryFromForm(form: ExemptionFormState): string {
  const combineMode = resolveEffectiveCombine(form);
  const base = describeExemptionPolicy({
    timeEnabled: form.timeEnabled,
    cycleDays: 30,
    autoRenew: combineMode === 'AND' ? false : form.autoRenew,
    maxCycles: toOptionalNum(form.maxCycles),
    matchesEnabled: form.matchesEnabled,
    matchLimit: toOptionalNum(form.matchLimit),
    combineMode,
    discountEnabled: form.discountEnabled,
    ...resolveDiscountFields(form),
    durationCycles: toOptionalNum(form.durationCycles),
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
  const accessGrant = buildAccessGrantInput(form);
  const feeDiscount = buildFeeDiscountInput(form);
  return {
    targetType,
    targetId,
    reasonCode: form.reasonCode,
    notes: form.notes || undefined,
    ...(accessGrant ? { accessGrant } : {}),
    ...(feeDiscount ? { feeDiscount } : {}),
  };
}
