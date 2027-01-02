import { prisma } from '@/lib/prisma';
import {
  evaluateAccessGrant,
  resolveMatchCountWindowStart,
} from '@/core/billing/exemption-policy.logic';
import {
  isGrantedGuardianPlanTier,
  type AccessGrantEvaluation,
  type AccessGrantExemptionRecord,
  type FeeDiscountExemptionRecord,
  type GrantedGuardianPlanTier,
} from '@/core/billing/exemption-policy.types';
import { countExemptionMatchesSince, markExemptionExhausted } from './billing-exemption-eval-helpers.logic';

export interface TargetExemptionState {
  accessGrant: AccessGrantExemptionRecord | null;
  accessEvaluation: AccessGrantEvaluation | null;
  feeDiscount: FeeDiscountExemptionRecord | null;
  trialBlockedByExemption: boolean;
  lastClosedAccessPlanTier?: GrantedGuardianPlanTier | null;
}

const EMPTY_STATE: TargetExemptionState = {
  accessGrant: null,
  accessEvaluation: null,
  feeDiscount: null,
  trialBlockedByExemption: false,
  lastClosedAccessPlanTier: null,
};

function toGrantedPlanTier(tier?: string | null): GrantedGuardianPlanTier | null {
  return isGrantedGuardianPlanTier(tier) ? tier : null;
}

async function evaluateActiveGrant(
  activeAccess: AccessGrantExemptionRecord,
  target: { ctId?: string | null; userId?: string | null },
  now: Date,
) {
  const matchesInWindow = activeAccess.matchesEnabled
    ? await countExemptionMatchesSince(target, resolveMatchCountWindowStart(activeAccess, now), activeAccess.grantedPlanTier ?? null)
    : 0;
  const accessEvaluation = evaluateAccessGrant(activeAccess, matchesInWindow, now);
  if (accessEvaluation?.exhausted) {
    await markExemptionExhausted(
      activeAccess.id,
      target,
      now,
      activeAccess.matchesEnabled ? matchesInWindow : undefined,
    );
  }
  return accessEvaluation;
}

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
  const closedAccess = rows.find((r) => r.layer === 'ACCESS_GRANT' && (r.status === 'REVOKED' || r.status === 'EXHAUSTED'));
  const accessEvaluation = activeAccess ? await evaluateActiveGrant(activeAccess, target, now) : null;
  const exhausted = Boolean(accessEvaluation?.exhausted);

  return {
    accessGrant: accessEvaluation?.active ? activeAccess : null,
    accessEvaluation,
    feeDiscount,
    trialBlockedByExemption: Boolean(closedAccess) || exhausted,
    lastClosedAccessPlanTier: toGrantedPlanTier(exhausted ? activeAccess?.grantedPlanTier : closedAccess?.grantedPlanTier),
  };
}
