import {
  formatExemptionHistorySummary,
  resolveEffectiveExemptionStatus,
  type ExemptionHistoryItemDto,
  type ExemptionHistorySourceRecord,
} from '@/core/billing/exemption-history.logic';
import { isGrantedGuardianPlanTier } from '@/core/billing/exemption-policy.types';

export interface PrismaExemptionHistoryRow extends ExemptionHistorySourceRecord {
  targetType: string;
  ctId: string | null;
  userId: string | null;
  ct?: { id: string; name: string; cnpj: string | null } | null;
  user?: { id: string; name: string; email: string } | null;
  grantedBy?: { name: string } | null;
  revokedBy?: { name: string } | null;
}

function resolveHistoryTarget(row: PrismaExemptionHistoryRow) {
  if (row.targetType === 'CT') {
    return {
      targetType: 'CT' as const,
      targetId: row.ctId ?? row.ct?.id ?? '',
      targetName: row.ct?.name ?? 'Academia',
      targetSubtitle: row.ct?.cnpj ?? null,
    };
  }
  return {
    targetType: 'USER' as const,
    targetId: row.userId ?? row.user?.id ?? '',
    targetName: row.user?.name ?? 'Usuário',
    targetSubtitle: row.user?.email ?? null,
  };
}

function resolveHistoryAuditFields(row: PrismaExemptionHistoryRow) {
  return {
    notes: row.notes ?? null,
    grantedByName: row.grantedBy?.name ?? null,
    grantedAt: new Date(row.grantedAt).toISOString(),
    revokedByName: row.revokedBy?.name ?? null,
    revokedAt: row.revokedAt ? new Date(row.revokedAt).toISOString() : null,
    revokeMode: row.revokeMode ?? null,
    revokeReason: row.revokeReason ?? null,
  };
}

export function mapExemptionHistoryItem(
  row: PrismaExemptionHistoryRow,
  now: Date = new Date(),
): ExemptionHistoryItemDto {
  return {
    id: row.id,
    ...resolveHistoryTarget(row),
    layer: row.layer === 'FEE_DISCOUNT' ? 'FEE_DISCOUNT' : 'ACCESS_GRANT',
    status: row.status,
    effectiveStatus: resolveEffectiveExemptionStatus(row, now),
    summary: formatExemptionHistorySummary(row),
    grantedPlanTier: isGrantedGuardianPlanTier(row.grantedPlanTier) ? row.grantedPlanTier : null,
    combineMode: row.combineMode === 'AND' ? 'AND' : 'OR',
    matchesEnabled: Boolean(row.matchesEnabled),
    matchLimit: row.matchLimit ?? null,
    matchesUsedAtClose: row.matchesUsedAtClose ?? null,
    reasonCode: row.reasonCode,
    ...resolveHistoryAuditFields(row),
  };
}
