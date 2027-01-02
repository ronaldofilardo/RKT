import { prisma } from '@/lib/prisma';
import { evaluateAccessGrant, resolveMatchCountWindowStart } from '@/core/billing/exemption-policy.logic';
import { isGrantedGuardianPlanTier, type AccessGrantEvaluation, type AccessGrantExemptionRecord, type GrantedGuardianPlanTier } from '@/core/billing/exemption-policy.types';
import { countExemptionMatchesSince } from '@/services/billing-exemption-eval-helpers.logic';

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
    const suffix = r.timeEnabled && isRenewingOr ? '/ciclo' : '';
    parts.push(`${evalRes.matchesUsed}/${r.matchLimit} jogos${suffix}`);
  }
  return parts.join(r.combineMode === 'AND' ? ' E ' : ' OU ') || 'Isento';
}

function formatDiscountSummary(r: { discountPercent: number | null; discountFixedCents: number | null; durationCycles: number | null }): string {
  const amount = r.discountPercent ? `${r.discountPercent}% OFF` : `R$ ${((r.discountFixedCents ?? 0) / 100).toFixed(0)} OFF`;
  return r.durationCycles ? `${amount} (${r.durationCycles} fat.)` : amount;
}

function applyExemptionRowToInfo(prev: ActiveExemptionBadgeInfo, r: any, matchesInWindow: number, now: Date): void {
  if (r.layer === 'FEE_DISCOUNT') {
    if (r.status === 'ACTIVE' && !prev.discountSummary) prev.discountSummary = formatDiscountSummary(r);
    return;
  }
  if (r.layer !== 'ACCESS_GRANT') return;
  const evalRes = r.status === 'ACTIVE' ? evaluateAccessGrant(r, matchesInWindow, now) : null;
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
      status: { in: ['ACTIVE', 'EXHAUSTED', 'REVOKED'] },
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

  const matchCounts = await Promise.all(
    rows.map((r) => {
      if (r.layer !== 'ACCESS_GRANT' || r.status !== 'ACTIVE' || !r.matchesEnabled) return Promise.resolve(0);
      const since = resolveMatchCountWindowStart(r as unknown as AccessGrantExemptionRecord, now);
      return countExemptionMatchesSince(
        { ctId: r.ctId, userId: r.userId },
        since,
        isGrantedGuardianPlanTier(r.grantedPlanTier) ? r.grantedPlanTier : null,
      );
    }),
  );

  rows.forEach((r, idx) => {
    const key = r.ctId ? `CT:${r.ctId}` : r.userId ? `USER:${r.userId}` : null;
    if (!key) return;
    const prev = map.get(key) ?? { accessSummary: null, discountSummary: null, exemptionExpired: false, grantedPlanTier: null };
    applyExemptionRowToInfo(prev, r, matchCounts[idx] ?? 0, now);
    map.set(key, prev);
  });
  return map;
}
