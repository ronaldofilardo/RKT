import { prisma } from '@/lib/prisma';
import { evaluateAccessGrant } from '@/core/billing/exemption-policy.logic';
import { isGrantedGuardianPlanTier, type AccessGrantEvaluation, type GrantedGuardianPlanTier } from '@/core/billing/exemption-policy.types';

export interface ActiveExemptionBadgeInfo {
  accessSummary: string | null;
  discountSummary: string | null;
  exemptionExpired: boolean;
  grantedPlanTier: GrantedGuardianPlanTier | null;
}

function formatAccessSummary(
  r: { timeEnabled: boolean; cycleDays: number; autoRenew: boolean; matchesEnabled: boolean; matchLimit: number | null; combineMode?: string | null },
  evalRes: AccessGrantEvaluation,
): string {
  const isRenewingOr = r.autoRenew && r.combineMode !== 'AND';
  const parts: string[] = [];
  if (r.timeEnabled && evalRes.daysRemaining !== null) {
    parts.push(isRenewingOr ? `Prazo ${r.cycleDays}d (ciclo ${evalRes.cycleNumber} · ${evalRes.daysRemaining}d)` : `Prazo (${evalRes.daysRemaining}d)`);
  }
  if (r.matchesEnabled && r.matchLimit) {
    parts.push(r.timeEnabled && isRenewingOr ? `Franquia ${r.matchLimit} jogos/ciclo` : `Pacote ${r.matchLimit} jogos`);
  }
  return parts.join(r.combineMode === 'AND' ? ' E ' : ' OU ') || 'Isento';
}

function formatDiscountSummary(r: { discountPercent: number | null; discountFixedCents: number | null; durationCycles: number | null }): string {
  const amount = r.discountPercent ? `${r.discountPercent}% OFF` : `R$ ${((r.discountFixedCents ?? 0) / 100).toFixed(0)} OFF`;
  return r.durationCycles ? `${amount} (${r.durationCycles} fat.)` : amount;
}

function applyExemptionRowToInfo(prev: ActiveExemptionBadgeInfo, r: any, now: Date): void {
  if (r.layer === 'FEE_DISCOUNT') {
    if (r.status === 'ACTIVE' && !prev.discountSummary) prev.discountSummary = formatDiscountSummary(r);
    return;
  }
  if (r.layer !== 'ACCESS_GRANT') return;
  const evalRes = r.status === 'ACTIVE' ? evaluateAccessGrant(r, 0, now) : null;
  if (evalRes?.active) {
    prev.accessSummary = formatAccessSummary(r, evalRes);
    prev.grantedPlanTier = isGrantedGuardianPlanTier(r.grantedPlanTier) ? r.grantedPlanTier : null;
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
      matchesEnabled: true, matchLimit: true, combineMode: true, expiresAt: true,
      grantedAt: true, grantedPlanTier: true,
      discountPercent: true, discountFixedCents: true, durationCycles: true,
    },
  });

  for (const r of rows) {
    const key = r.ctId ? `CT:${r.ctId}` : r.userId ? `USER:${r.userId}` : null;
    if (!key) continue;
    const prev = map.get(key) ?? { accessSummary: null, discountSummary: null, exemptionExpired: false, grantedPlanTier: null };
    applyExemptionRowToInfo(prev, r, now);
    map.set(key, prev);
  }
  return map;
}
