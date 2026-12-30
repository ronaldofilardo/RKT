import { evaluateAccessGrant } from './exemption-policy.logic';
import { describeExemptionPolicy } from './exemption-summary.logic';
import { isGrantedGuardianPlanTier, type AccessGrantExemptionRecord } from './exemption-policy.types';
import type { EffectiveExemptionStatus, ExemptionHistorySourceRecord } from './exemption-history.types';

export type {
  EffectiveExemptionStatus,
  ExemptionHistoryItemDto,
  ExemptionHistorySourceRecord,
} from './exemption-history.types';

export const SUPERSEDED_REVOKE_REASON = 'Substituída por nova política';

/**
 * Classifica o status efetivo de uma isenção sem depender de cron.
 * EXPIRED_PENDING detecta vencimento por prazo sem query N+1 de partidas;
 * exaustão por partidas (ou modo AND) consolida como EXHAUSTED em loadTargetExemptionState.
 */
export function resolveEffectiveExemptionStatus(
  record: ExemptionHistorySourceRecord,
  now: Date = new Date(),
): EffectiveExemptionStatus {
  if (record.status === 'REVOKED') {
    return record.revokeReason === SUPERSEDED_REVOKE_REASON ? 'SUPERSEDED' : 'REVOKED';
  }
  if (record.status === 'EXHAUSTED') return 'EXHAUSTED';
  if (record.status === 'ACTIVE' && record.layer === 'ACCESS_GRANT') {
    const accessRecord: AccessGrantExemptionRecord = {
      ...record,
      combineMode: record.combineMode === 'AND' ? 'AND' : 'OR',
      grantedPlanTier: isGrantedGuardianPlanTier(record.grantedPlanTier) ? record.grantedPlanTier : null,
    };
    if (evaluateAccessGrant(accessRecord, 0, now)?.exhausted) return 'EXPIRED_PENDING';
    if (record.revokeMode === 'END_OF_CYCLE') return 'ENDING_CYCLE';
  }
  return 'ACTIVE';
}

export function formatExemptionHistorySummary(record: ExemptionHistorySourceRecord): string {
  const isAccess = record.layer === 'ACCESS_GRANT';
  const raw = describeExemptionPolicy({
    timeEnabled: isAccess ? record.timeEnabled : false,
    cycleDays: record.cycleDays,
    autoRenew: record.autoRenew,
    maxCycles: record.maxCycles,
    matchesEnabled: isAccess ? record.matchesEnabled : false,
    matchLimit: record.matchLimit,
    combineMode: record.combineMode === 'AND' ? 'AND' : 'OR',
    discountEnabled: !isAccess,
    discountPercent: record.discountPercent,
    discountFixedCents: record.discountFixedCents,
    durationCycles: record.durationCycles,
  });
  return raw.replace(/\.\s*Sem degustação após encerramento\.$/, '');
}
