import { prisma } from '@/lib/prisma';
import { computeCycleWindow } from '@/core/billing/exemption-policy.logic';

export interface ActiveExemptionBadgeInfo {
  accessSummary: string | null;
  discountSummary: string | null;
}

function formatAccessSummary(r: {
  timeEnabled: boolean;
  cycleDays: number;
  autoRenew: boolean;
  matchesEnabled: boolean;
  matchLimit: number | null;
  grantedAt: Date;
}): string {
  const parts: string[] = [];
  if (r.timeEnabled) {
    const { cycleNumber, daysRemaining } = computeCycleWindow(r.grantedAt, r.cycleDays);
    parts.push(r.autoRenew ? `Prazo 30d (ciclo ${cycleNumber} · ${daysRemaining}d)` : `Prazo (${daysRemaining}d)`);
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

export async function loadActiveExemptionsMap(
  userIds: string[],
  ctIds: string[],
): Promise<Map<string, ActiveExemptionBadgeInfo>> {
  const map = new Map<string, ActiveExemptionBadgeInfo>();
  if (typeof prisma.billingExemption?.findMany !== 'function') return map;
  if (userIds.length === 0 && ctIds.length === 0) return map;

  const rows = await prisma.billingExemption.findMany({
    where: {
      status: 'ACTIVE',
      OR: [
        ...(userIds.length > 0 ? [{ userId: { in: userIds } }] : []),
        ...(ctIds.length > 0 ? [{ ctId: { in: ctIds } }] : []),
      ],
    },
    select: {
      userId: true, ctId: true, layer: true, timeEnabled: true, cycleDays: true,
      autoRenew: true, matchesEnabled: true, matchLimit: true, grantedAt: true,
      discountPercent: true, discountFixedCents: true, durationCycles: true,
    },
  });

  for (const r of rows) {
    const key = r.ctId ? `CT:${r.ctId}` : r.userId ? `USER:${r.userId}` : null;
    if (!key) continue;
    const prev = map.get(key) ?? { accessSummary: null, discountSummary: null };
    if (r.layer === 'ACCESS_GRANT') prev.accessSummary = formatAccessSummary(r);
    if (r.layer === 'FEE_DISCOUNT') prev.discountSummary = formatDiscountSummary(r);
    map.set(key, prev);
  }
  return map;
}

