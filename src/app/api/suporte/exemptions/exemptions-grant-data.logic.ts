import type { GrantExemptionInput } from '@/schemas/billing-exemption';

type TargetWhere = { ctId: string } | { userId: string };

export function buildAccessGrantCreateData(
  actorUserId: string,
  input: GrantExemptionInput,
  targetWhere: TargetWhere,
  now: Date,
) {
  const ag = input.accessGrant!;
  return {
    targetType: input.targetType,
    ...targetWhere,
    layer: 'ACCESS_GRANT' as const,
    status: 'ACTIVE' as const,
    timeEnabled: ag.timeEnabled,
    cycleDays: ag.cycleDays,
    autoRenew: ag.autoRenew,
    maxCycles: ag.maxCycles ?? null,
    matchesEnabled: ag.matchesEnabled,
    matchLimit: ag.matchLimit ?? null,
    combineMode: ag.combineMode ?? 'OR',
    expiresAt: ag.expiresAt ? new Date(ag.expiresAt) : null,
    grantedPlanTier: ag.grantedPlanTier ?? null,
    reasonCode: input.reasonCode,
    notes: input.notes?.trim() || null,
    grantedByUserId: actorUserId,
    grantedAt: now,
  };
}

export function buildFeeDiscountCreateData(
  actorUserId: string,
  input: GrantExemptionInput,
  targetWhere: TargetWhere,
  now: Date,
) {
  const fd = input.feeDiscount!;
  return {
    targetType: input.targetType,
    ...targetWhere,
    layer: 'FEE_DISCOUNT' as const,
    status: 'ACTIVE' as const,
    discountPercent: fd.discountPercent ?? null,
    discountFixedCents: fd.discountFixedCents ?? null,
    durationCycles: fd.durationCycles ?? null,
    reasonCode: input.reasonCode,
    notes: input.notes?.trim() || null,
    grantedByUserId: actorUserId,
    grantedAt: now,
  };
}
