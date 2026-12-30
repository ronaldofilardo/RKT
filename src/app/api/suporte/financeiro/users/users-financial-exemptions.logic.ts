import { prisma } from '@/lib/prisma';
import { computeCycleWindow, evaluateAccessGrant } from '@/core/billing/exemption-policy.logic';

export interface ActiveExemptionBadgeInfo {
  accessSummary: string | null;
  discountSummary: string | null;
  exemptionExpired: boolean;
}

function formatAccessSummary(r: {
  timeEnabled: boolean;
  cycleDays: number;
  autoRenew: boolean;
  matchesEnabled: boolean;
  matchLimit: number | null;
  grantedAt: Date;
}, now: Date): string {
  const parts: string[] = [];
  if (r.timeEnabled) {
    const { cycleNumber, daysRemaining } = computeCycleWindow(r.grantedAt, r.cycleDays, now);
    parts.push(r.autoRenew ? `Prazo ${r.cycleDays}d (ciclo ${cycleNumber} · ${daysRemaining}d)` : `Prazo (${daysRemaining}d)`);
  }
  if (r.matchesEnabled && r.matchLimit) {
    parts.push(r.timeEnabled && r.autoRenew ? `Franquia ${r.matchLimit} jogos/ciclo` : `Pacote ${r.matchLimit} jogos`);
  }
  return parts.join(' + ') || 'Isento';
}

function formatDiscountSummary(r: {
  discountPercent: number | null;
  discountFixedCents: number | null;
  durationCycles: number | null;
}): string {
  const amount = r.discountPercent
    ? `${r.discountPercent}% OFF`
    : `R$ ${((r.discountFixedCents ?? 0) / 100).toFixed(0)} OFF`;
  return r.durationCycles ? `${amount} (${r.durationCycles} fat.)` : amount;
}

function applyExemptionRowToInfo(prev: ActiveExemptionBadgeInfo, r: any, now: Date): void {
  if (r.layer === 'FEE_DISCOUNT') {
    if (r.status === 'ACTIVE' && !prev.discountSummary) prev.discountSummary = formatDiscountSummary(r);
    return;
  }
  if (r.layer !== 'ACCESS_GRANT') return;
  if (r.status === 'ACTIVE' && evaluateAccessGrant(r, 0, now)?.active) {
    prev.accessSummary = formatAccessSummary(r, now);
    prev.exemptionExpired = false;
    return;
  }
  if (!prev.accessSummary) prev.exemptionExpired = true;
}

export async function loadActiveExemptionsMap(
  userIds: string[],
  ctIds: string[],
  now: Date = new Date(),
): Promise<Map<string, ActiveExemptionBadgeInfo>> {
  const map = new Map<string, ActiveExemptionBadgeInfo>();
  if (typeof prisma.billingExemption?.findMany !== 'function') return map;
  if (userIds.length === 0 && ctIds.length === 0) return map;

  const rows = await prisma.billingExemption.findMany({
    where: {
      status: { in: ['ACTIVE', 'EXHAUSTED'] },
      OR: [
        ...(userIds.length > 0 ? [{ userId: { in: userIds } }] : []),
        ...(ctIds.length > 0 ? [{ ctId: { in: ctIds } }] : []),
      ],
    },
    orderBy: { grantedAt: 'desc' },
    select: {
      id: true, status: true, userId: true, ctId: true, layer: true,
      timeEnabled: true, cycleDays: true, autoRenew: true, maxCycles: true,
      matchesEnabled: true, matchLimit: true, expiresAt: true, grantedAt: true,
      discountPercent: true, discountFixedCents: true, durationCycles: true,
    },
  });

  for (const r of rows) {
    const key = r.ctId ? `CT:${r.ctId}` : r.userId ? `USER:${r.userId}` : null;
    if (!key) continue;
    const prev = map.get(key) ?? { accessSummary: null, discountSummary: null, exemptionExpired: false };
    applyExemptionRowToInfo(prev, r, now);
    map.set(key, prev);
  }
  return map;
}
