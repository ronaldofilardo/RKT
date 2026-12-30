import { prisma } from '@/lib/prisma';
import { evaluateAccessGrant } from '@/core/billing/exemption-policy.logic';

const NINETY_DAYS_MS = 90 * 24 * 60 * 60 * 1000;

export interface ExemptionsOverviewSummary {
  totalActive: number;
  accessGrantCount: number;
  feeDiscountCount: number;
  longRunningRenewingCount: number;
  expiredCount: number;
}

export async function getExemptionsOverviewSummary(now: Date = new Date()): Promise<ExemptionsOverviewSummary> {
  if (typeof prisma.billingExemption?.findMany !== 'function') {
    return { totalActive: 0, accessGrantCount: 0, feeDiscountCount: 0, longRunningRenewingCount: 0, expiredCount: 0 };
  }
  const rows = await prisma.billingExemption.findMany({
    where: { status: { in: ['ACTIVE', 'EXHAUSTED'] } },
    select: {
      id: true, status: true, layer: true, timeEnabled: true, cycleDays: true,
      autoRenew: true, maxCycles: true, matchesEnabled: true, matchLimit: true,
      combineMode: true, expiresAt: true, grantedAt: true,
    },
  });
  const cutoffMs = now.getTime() - NINETY_DAYS_MS;
  let accessGrantCount = 0;
  let feeDiscountCount = 0;
  let longRunningRenewingCount = 0;
  let expiredCount = 0;

  for (const r of rows) {
    if (r.layer === 'FEE_DISCOUNT' && r.status === 'ACTIVE') {
      feeDiscountCount += 1;
      continue;
    }
    if (r.layer !== 'ACCESS_GRANT') continue;
    if (r.status === 'EXHAUSTED') {
      expiredCount += 1;
      continue;
    }
    const evalRes = evaluateAccessGrant(
      { ...r, combineMode: r.combineMode === 'AND' ? 'AND' : 'OR' },
      0,
      now,
    );
    if (evalRes?.exhausted) {
      expiredCount += 1;
      continue;
    }
    accessGrantCount += 1;
    if (r.timeEnabled && r.autoRenew && r.maxCycles === null && r.grantedAt.getTime() <= cutoffMs) {
      longRunningRenewingCount += 1;
    }
  }
  return {
    totalActive: accessGrantCount + feeDiscountCount,
    accessGrantCount,
    feeDiscountCount,
    longRunningRenewingCount,
    expiredCount,
  };
}
