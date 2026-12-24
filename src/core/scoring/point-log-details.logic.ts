import type { PointDetails } from './types';
import type { PointLogRow } from './point-log-row.types';

function resolveAutoRallyLength(log: PointLogRow): number {
  if (log.annotations?.rallyLength !== undefined) return log.annotations.rallyLength;
  if (log.type === 'ACE' || log.type === 'DOUBLE_FAULT') return 1;
  return log.annotations?.rallyDetails?.situacao === 'devolucao' ? 2 : 0;
}

function resolveIsSecondServe(log: PointLogRow): boolean {
  const ann = log.annotations;
  return log.type === 'DOUBLE_FAULT'
    || Boolean(ann?.firstFaultDetail)
    || ann?.isSecondServe === true
    || ann?.isFirstServe === false;
}

/**
 * Constrói um `PointDetails` mínimo a partir do `PointLogRow` como fallback.
 */
export function buildPointDetailsFromLog(log: PointLogRow): PointDetails {
  const ann = log.annotations;
  const isSecondServe = resolveIsSecondServe(log);
  return {
    winnerId: log.winnerId,
    type: log.type as PointDetails['type'],
    isFirstServe: !isSecondServe,
    isSecondServe,
    serverId: log.serverId,
    timestamp: log.timestamp.getTime(),
    rallyDetails: ann?.rallyDetails ?? null,
    rallyLength: resolveAutoRallyLength(log),
    firstFaultDetail: ann?.firstFaultDetail ?? null,
    receiverId: log.receiverId ?? ann?.receiverId ?? undefined,
    courtSide: (log.courtSide ?? ann?.courtSide ?? undefined) as 'deuce' | 'ad' | undefined,
    hitterId: log.hitterId ?? ann?.hitterId ?? undefined,
  };
}
