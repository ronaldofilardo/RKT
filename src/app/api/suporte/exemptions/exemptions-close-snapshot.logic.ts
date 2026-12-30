import { resolveMatchCountWindowStart } from '@/core/billing/exemption-policy.logic';
import {
  isGrantedGuardianPlanTier,
  type AccessGrantExemptionRecord,
} from '@/core/billing/exemption-policy.types';
import { SUPERSEDED_REVOKE_REASON } from '@/core/billing/exemption-history.logic';
import { countExemptionMatchesSince } from '@/services/billing-exemption-eval-helpers.logic';

export async function computeExemptionMatchesUsedSnapshot(
  exemption: {
    layer?: string;
    ctId?: string | null;
    userId?: string | null;
    timeEnabled?: boolean;
    cycleDays?: number;
    autoRenew?: boolean;
    maxCycles?: number | null;
    matchesEnabled?: boolean;
    matchLimit?: number | null;
    combineMode?: string | null;
    expiresAt?: Date | string | null;
    grantedPlanTier?: string | null;
    grantedAt?: Date | string;
    status?: string;
    id?: string;
  },
  now: Date,
): Promise<number | null> {
  if (exemption.layer !== 'ACCESS_GRANT' || !exemption.matchesEnabled || !exemption.grantedAt) {
    return null;
  }
  const record: AccessGrantExemptionRecord = {
    id: exemption.id ?? '',
    status: exemption.status ?? 'ACTIVE',
    timeEnabled: Boolean(exemption.timeEnabled),
    cycleDays: exemption.cycleDays ?? 30,
    autoRenew: Boolean(exemption.autoRenew),
    maxCycles: exemption.maxCycles ?? null,
    matchesEnabled: Boolean(exemption.matchesEnabled),
    matchLimit: exemption.matchLimit ?? null,
    combineMode: exemption.combineMode === 'AND' ? 'AND' : 'OR',
    expiresAt: exemption.expiresAt ?? null,
    grantedPlanTier: isGrantedGuardianPlanTier(exemption.grantedPlanTier) ? exemption.grantedPlanTier : null,
    grantedAt: exemption.grantedAt,
  };
  const since = resolveMatchCountWindowStart(record, now);
  return countExemptionMatchesSince({ ctId: exemption.ctId, userId: exemption.userId }, since, record.grantedPlanTier);
}

export async function supersedeActiveLayerExemptions(
  tx: any,
  targetWhere: { ctId?: string; userId?: string },
  layer: 'ACCESS_GRANT' | 'FEE_DISCOUNT',
  actorUserId: string,
  now: Date,
): Promise<void> {
  const baseData = {
    status: 'REVOKED',
    revokedAt: now,
    revokedByUserId: actorUserId,
    revokeMode: 'IMMEDIATE',
    revokeReason: SUPERSEDED_REVOKE_REASON,
  };
  if (layer !== 'ACCESS_GRANT' || typeof tx.billingExemption?.findMany !== 'function' || typeof tx.billingExemption?.update !== 'function') {
    await tx.billingExemption.updateMany({ where: { ...targetWhere, layer, status: 'ACTIVE' }, data: baseData });
    return;
  }
  const actives = await tx.billingExemption.findMany({ where: { ...targetWhere, layer, status: 'ACTIVE' } });
  for (const prev of actives) {
    const matchesUsedAtClose = await computeExemptionMatchesUsedSnapshot(prev, now);
    await tx.billingExemption.update({
      where: { id: prev.id },
      data: matchesUsedAtClose === null ? baseData : { ...baseData, matchesUsedAtClose },
    });
  }
}
