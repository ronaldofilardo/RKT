import { prisma } from '@/lib/prisma';
import {
  evaluateAccessGrant,
  resolveMatchCountWindowStart,
} from '@/core/billing/exemption-policy.logic';
import type {
  AccessGrantEvaluation,
  AccessGrantExemptionRecord,
  FeeDiscountExemptionRecord,
} from '@/core/billing/exemption-policy.types';
import { countExemptionMatchesSince, markExemptionExhausted } from './billing-exemption-eval-helpers.logic';

export interface TargetExemptionState {
  accessGrant: AccessGrantExemptionRecord | null;
  accessEvaluation: AccessGrantEvaluation | null;
  feeDiscount: FeeDiscountExemptionRecord | null;
  trialBlockedByExemption: boolean;
}

const EMPTY_STATE: TargetExemptionState = {
  accessGrant: null,
  accessEvaluation: null,
  feeDiscount: null,
  trialBlockedByExemption: false,
};

export async function loadTargetExemptionState(
  target: { ctId?: string | null; userId?: string | null },
  now: Date = new Date(),
): Promise<TargetExemptionState> {
  if (!target.ctId && !target.userId) return EMPTY_STATE;
  if (typeof prisma.billingExemption?.findMany !== 'function') return EMPTY_STATE;

  const where = target.ctId ? { ctId: target.ctId } : { userId: target.userId! };
  const rows = await prisma.billingExemption.findMany({ where, orderBy: { grantedAt: 'desc' }, take: 20 });
  if (rows.length === 0) return EMPTY_STATE;

  const activeAccess = (rows.find((r) => r.layer === 'ACCESS_GRANT' && r.status === 'ACTIVE') ?? null) as AccessGrantExemptionRecord | null;
  const feeDiscount = (rows.find((r) => r.layer === 'FEE_DISCOUNT' && r.status === 'ACTIVE') ?? null) as FeeDiscountExemptionRecord | null;
  let trialBlockedByExemption = rows.some((r) => r.layer === 'ACCESS_GRANT' && (r.status === 'REVOKED' || r.status === 'EXHAUSTED'));

  let accessEvaluation: AccessGrantEvaluation | null = null;
  if (activeAccess) {
    const matchesInWindow = activeAccess.matchesEnabled
      ? await countExemptionMatchesSince(target, resolveMatchCountWindowStart(activeAccess, now), activeAccess.grantedPlanTier ?? null)
      : 0;
    accessEvaluation = evaluateAccessGrant(activeAccess, matchesInWindow, now);
    if (accessEvaluation?.exhausted) {
      await markExemptionExhausted(
        activeAccess.id,
        target,
        now,
        activeAccess.matchesEnabled ? matchesInWindow : undefined,
      );
      trialBlockedByExemption = true;
    }
  }

  return {
    accessGrant: accessEvaluation?.active ? activeAccess : null,
    accessEvaluation,
    feeDiscount,
    trialBlockedByExemption,
  };
}
