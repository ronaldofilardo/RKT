import { COURT_GEOMETRY } from './court-geometry';
import type { CourtConstraintTrigger, ServeCourtSide } from './court-allowed-zone.types';
import type { TimelinePoint } from './timeline.types';

const { viewW, singlesL, singlesR, centerX } = COURT_GEOMETRY;

export type InferredServeDirection = 'fechado' | 'centro' | 'aberto';

/**
 * Infere a direção do saque (fechado/T, centro/corpo, aberto) a partir da
 * coordenada `x` em % e do lado de saque (`deuce`/`ad`).
 * Retorna `undefined` para faltas na rede (NET) ou gatilhos que não sejam saque.
 */
export function inferServeDirection(params: {
  trigger: CourtConstraintTrigger | null;
  xPct: number;
  serveCourtSide: ServeCourtSide;
}): InferredServeDirection | undefined {
  const { trigger, xPct, serveCourtSide } = params;
  if (!trigger) return undefined;
  if (trigger.kind === 'fault' && trigger.faultType === 'net') return undefined;
  if (trigger.kind === 'how-ended' && trigger.option !== 'ACE') return undefined;

  const gx = (xPct / 100) * viewW;
  const boxWidth = singlesR - centerX; // 71u, idêntico ao lado ad (centerX - singlesL).

  if (serveCourtSide === 'deuce') {
    if (gx < centerX) return 'fechado';
    if (gx > singlesR) return 'aberto';
    const t = (gx - centerX) / boxWidth;
    if (t < 1 / 3) return 'fechado';
    return t < 2 / 3 ? 'centro' : 'aberto';
  }

  if (gx > centerX) return 'fechado';
  if (gx < singlesL) return 'aberto';
  const t = (centerX - gx) / boxWidth;
  if (t < 1 / 3) return 'fechado';
  return t < 2 / 3 ? 'centro' : 'aberto';
}

/**
 * Retorna `courtSide` salvo no ponto ou infere pelo placar em partidas legadas.
 */
export function deriveLegacyCourtSide(
  point: Pick<TimelinePoint, 'courtSide' | 'gameScore' | 'gameIsDeuce' | 'gameAdvantage' | 'isTiebreak'>,
): ServeCourtSide {
  if (point.courtSide === 'deuce' || point.courtSide === 'ad') return point.courtSide;
  const total = (point.gameScore?.player1 ?? 0) + (point.gameScore?.player2 ?? 0);
  if (point.isTiebreak) return total % 2 === 0 ? 'deuce' : 'ad';
  if (point.gameIsDeuce) return point.gameAdvantage ? 'ad' : 'deuce';
  return total % 2 === 0 ? 'deuce' : 'ad';
}
