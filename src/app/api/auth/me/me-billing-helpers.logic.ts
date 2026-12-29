import { prisma } from '@/lib/prisma';
import { calculateBillingState } from '@/core/billing/quota-engine.logic';
import { isCtBillingExemptActive } from '@/domain/billing-exempt-rules';
import type { TargetExemptionState } from '@/services/billing-exemption-eval.service';
import type { BillingAccountState } from '@/types/billing';

export interface ResolveBillingOptions {
  userId: string;
  role: string;
  createdAt: Date;
  userBillingExempt?: boolean;
  canOperate?: boolean;
  playerId?: string | null;
  activeContextId: string | null;
  activeArea: string | null;
  memberships: Array<{ kind: string; ctId: string | null; status: string }>;
  activeCt?: {
    createdAt: Date;
    billingExempt: boolean;
    billingExemptRevokedAt: Date | null;
    subscriptions: Array<{ status: string; pastDueSince: Date | null }>;
  } | null;
}

export function shouldSkipMatchCount(opts: ResolveBillingOptions, ctId: string | null): boolean {
  if (opts.userBillingExempt) return true;
  if (!ctId || !opts.activeCt) return false;
  return isCtBillingExemptActive(opts.activeCt) || opts.activeCt.subscriptions[0]?.status === 'ACTIVE';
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
  return calculateBillingState({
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
}
