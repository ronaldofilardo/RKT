import { prisma } from '@/lib/prisma';

const NINETY_DAYS_MS = 90 * 24 * 60 * 60 * 1000;

export interface ExemptionsOverviewSummary {
  totalActive: number;
  accessGrantCount: number;
  feeDiscountCount: number;
  longRunningRenewingCount: number;
}

export async function getExemptionsOverviewSummary(now: Date = new Date()): Promise<ExemptionsOverviewSummary> {
  if (typeof prisma.billingExemption?.findMany !== 'function') {
    return { totalActive: 0, accessGrantCount: 0, feeDiscountCount: 0, longRunningRenewingCount: 0 };
  }
  const active = await prisma.billingExemption.findMany({
    where: { status: 'ACTIVE' },
    select: { layer: true, timeEnabled: true, autoRenew: true, maxCycles: true, grantedAt: true },
  });
  const cutoffMs = now.getTime() - NINETY_DAYS_MS;
  const accessGrantCount = active.filter((r) => r.layer === 'ACCESS_GRANT').length;
  const feeDiscountCount = active.filter((r) => r.layer === 'FEE_DISCOUNT').length;
  const longRunningRenewingCount = active.filter(
    (r) => r.layer === 'ACCESS_GRANT' && r.timeEnabled && r.autoRenew && r.maxCycles === null && r.grantedAt.getTime() <= cutoffMs,
  ).length;
  return { totalActive: active.length, accessGrantCount, feeDiscountCount, longRunningRenewingCount };
}
