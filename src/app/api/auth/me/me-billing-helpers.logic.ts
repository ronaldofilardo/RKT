import { prisma } from '@/lib/prisma';
import { calculateBillingState } from '@/core/billing/quota-engine.logic';
import { isCtBillingExemptActive } from '@/domain/billing-exempt-rules';
import { evaluateTrialRetention } from '@/domain/trial-retention-rules';
import type { TargetExemptionState } from '@/services/billing-exemption-eval.service';
import type { BillingAccountState } from '@/types/billing';

export interface ResolveBillingOptions {
  userId: string;
  role: string;
  createdAt: Date;
  userBillingExempt?: boolean;
  userTrialExpiredAt?: Date | null;
  canOperate?: boolean;
  playerId?: string | null;
  activeContextId: string | null;
  activeArea: string | null;
  memberships: Array<{ kind: string; ctId: string | null; status: string }>;
  activeCt?: {
    id?: string;
    createdAt: Date;
    billingExempt: boolean;
    billingExemptRevokedAt: Date | null;
    trialExpiredAt?: Date | null;
    subscriptions: Array<{ status: string; pastDueSince: Date | null }>;
  } | null;
}

export function toFeeDiscountInfo(
  fd?: { discountPercent: number | null; discountFixedCents: number | null; durationCycles: number | null } | null,
) {
  return fd ? { discountPercent: fd.discountPercent, discountFixedCents: fd.discountFixedCents, durationCycles: fd.durationCycles } : null;
}

export function attachTrialRetention(
  billing: BillingAccountState,
  trialExpiredAt?: Date | null,
): BillingAccountState {
  if (billing.status !== 'EXPIRED' || !trialExpiredAt) return billing;
  const ret = evaluateTrialRetention(trialExpiredAt);
  return {
    ...billing,
    trialStage: ret.stage,
    daysSinceTrialEnd: ret.daysSinceTrialEnd,
    trialNoticeMilestone: ret.noticeMilestone,
    trialReadOnlyEndsAt: ret.readOnlyEndsAt,
    trialRetentionEndsAt: ret.retentionEndsAt,
  };
}

export function shouldSkipMatchCount(opts: ResolveBillingOptions, ctId: string | null): boolean {
  if (ctId) {
    if (!opts.activeCt) return false;
    return isCtBillingExemptActive(opts.activeCt) || opts.activeCt.subscriptions[0]?.status === 'ACTIVE';
  }
  return Boolean(opts.userBillingExempt);
}

export async function countBillingMatches(
  userId: string,
  ctId: string | null,
): Promise<number> {
  if (!prisma.match?.count) return 0;
  if (ctId) return prisma.match.count({ where: { ctId, deletedAt: null, isTemplate: false, isPublicTemplate: false } });
  return prisma.match.count({ where: { createdByUserId: userId, ctId: null, deletedAt: null, isTemplate: false, isPublicTemplate: false } });
}

export function buildCtBillingState(
  opts: ResolveBillingOptions,
  matchesCount: number,
  exemption?: TargetExemptionState,
): BillingAccountState {
  const ct = opts.activeCt ?? null;
  const latestSub = ct?.subscriptions?.[0];
  const hasPolicyRecord = Boolean(exemption?.accessEvaluation || exemption?.trialBlockedByExemption);
  const billing = calculateBillingState({
    role: opts.role,
    activeContextId: opts.activeContextId,
    activeArea: opts.activeArea,
    isLinkedToPayingEntity: false,
    isBillingExempt: hasPolicyRecord ? false : isCtBillingExemptActive(ct),
    accessExemption: exemption?.accessEvaluation ?? null,
    trialBlockedByExemption: exemption?.trialBlockedByExemption ?? false,
    hasActivePaidPlan: latestSub?.status === 'ACTIVE',
    subscriptionStatus: latestSub?.status ?? null,
    pastDueSince: latestSub?.pastDueSince ?? null,
    matchesCount,
    accountCreatedAt: ct?.createdAt ?? opts.createdAt,
  });
  const fd = exemption?.feeDiscount;
  return attachTrialRetention({
    ...billing,
    activeFeeDiscount: fd ? { discountPercent: fd.discountPercent, discountFixedCents: fd.discountFixedCents, durationCycles: fd.durationCycles } : null,
  }, ct?.trialExpiredAt ?? null);
}
