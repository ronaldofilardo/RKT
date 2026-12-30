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
import { invalidateCtAccessCache } from './ct-billing-cache.logic';
import { clearActorCache } from './access-actor-cache.logic';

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

async function countMatchesSince(
  target: { ctId?: string | null; userId?: string | null },
  since: Date,
): Promise<number> {
  if (typeof prisma.match?.count !== 'function') return 0;
  const owner = target.ctId ? { ctId: target.ctId } : { createdByUserId: target.userId ?? '', ctId: null };
  // Não filtra deletedAt: null — impede fraude de apagar partidas para ganhar créditos infinitos.
  return prisma.match.count({
    where: { ...owner, isTemplate: false, isPublicTemplate: false, createdAt: { gte: since } },
  });
}

async function markExemptionExhausted(
  exemptionId: string,
  target: { ctId?: string | null; userId?: string | null },
  now: Date,
): Promise<void> {
  await prisma.billingExemption.update({ where: { id: exemptionId }, data: { status: 'EXHAUSTED' } }).catch(() => null);
  if (target.ctId) {
    await prisma.trainingCenter.update({
      where: { id: target.ctId },
      data: { billingExempt: false, trialExpiredAt: now },
    }).catch(() => null);
    invalidateCtAccessCache(target.ctId);
  } else if (target.userId) {
    await prisma.user.update({
      where: { id: target.userId },
      data: { billingExempt: false, trialExpiredAt: now },
    }).catch(() => null);
    clearActorCache(target.userId);
  }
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
  let trialBlockedByExemption = rows.some((r) => r.layer === 'ACCESS_GRANT' && (r.status === 'REVOKED' || r.status === 'EXHAUSTED'));

  let accessEvaluation: AccessGrantEvaluation | null = null;
  if (activeAccess) {
    const matchesInWindow = activeAccess.matchesEnabled
      ? await countMatchesSince(target, resolveMatchCountWindowStart(activeAccess, now))
      : 0;
    accessEvaluation = evaluateAccessGrant(activeAccess, matchesInWindow, now);
    if (accessEvaluation?.exhausted) {
      await markExemptionExhausted(activeAccess.id, target, now);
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
