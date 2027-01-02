import type { FirstFaultDetail } from '@/schemas/contracts';
import type { PointLogRow } from './point-log-row.types';

/**
 * Extrai os detalhes da 1ª falta a partir de um `PointLog(FAULT_FIRST)`.
 * Prefere `annotations.firstFaultDetail`; se ausente, lê de `annotations.rallyDetails`.
 */
export function extractFaultDetailFromLog(log: PointLogRow): FirstFaultDetail {
  const ann = log.annotations;
  if (ann?.firstFaultDetail) return ann.firstFaultDetail;
  const rd = ann?.rallyDetails;
  return {
    ...(rd?.subtipo2 ? { errorType: rd.subtipo2 } : {}),
    ...(rd?.efeito ? { serveEffect: rd.efeito } : {}),
    ...(rd?.direcao ? { direction: rd.direcao } : {}),
    ...(rd?.courtZone ? { courtZone: rd.courtZone } : {}),
  };
}

/**
 * Dobra (fold) cada `PointLog(FAULT_FIRST)` dentro do `annotations.firstFaultDetail`
 * do ponto imediatamente seguinte, preservando 1 linha por ponto real na Timeline,
 * `pointNumber` intacto e compatibilidade integral com partidas legadas.
 * Uma 1ª falta ainda aberta no final (sem 2º saque) é omitida da lista concluída.
 */
export function foldFirstFaultLogs(pointLogs: PointLogRow[]): PointLogRow[] {
  const folded: PointLogRow[] = [];
  let pendingFault: FirstFaultDetail | null = null;
  let pendingCourtSide: 'deuce' | 'ad' | null | undefined;

  for (const log of pointLogs) {
    if (log.type === 'FAULT_FIRST') {
      pendingFault = extractFaultDetailFromLog(log);
      pendingCourtSide = log.courtSide ?? log.annotations?.courtSide;
      continue;
    }

    if (pendingFault) {
      const ann = log.annotations ?? {};
      const courtSide = log.courtSide ?? ann.courtSide ?? pendingCourtSide ?? undefined;
      folded.push({
        ...log,
        courtSide: courtSide ?? null,
        annotations: {
          ...ann,
          isFirstServe: false,
          isSecondServe: true,
          firstFaultDetail: ann.firstFaultDetail ?? pendingFault,
          ...(courtSide ? { courtSide } : {}),
        },
      });
      pendingFault = null;
      pendingCourtSide = undefined;
      continue;
    }

    folded.push(log);
  }

  return folded;
}
