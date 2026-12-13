import type { TimelinePoint, TennisFormat } from '@/core/scoring/types';
import { isServer, isWinner } from './types';
import { isTimelineBreakPoint, isTimelineGamePoint } from './pressure-point-eval.logic';

export interface ResilienceStatsResult {
  gameBallsTotal: number;
  gameBallsWon: number;
  resiliencePct: number | null;
}

/**
 * Calcula game balls do sacador e resiliência combinada (BP salvos + game balls convertidos).
 * Pontos decisivos No-Ad 40-40 são deduplicados via união por ponto (contam uma única vez).
 */
export function computeResilienceStats(
  points: TimelinePoint[],
  playerIndex: 1 | 2,
  format?: TennisFormat,
): ResilienceStatsResult {
  const oppIndex: 1 | 2 = playerIndex === 1 ? 2 : 1;
  const servicePoints = points.filter(
    (p) => isServer(p, playerIndex) && p.type !== 'FAULT_FIRST',
  );

  const isServerGameBall = (p: TimelinePoint) => isTimelineGamePoint(p, playerIndex, format);
  const isBpAgainstServer = (p: TimelinePoint) =>
    Boolean(p.isBreakPoint) || isTimelineBreakPoint(p, oppIndex, format);

  const gameBalls = servicePoints.filter(isServerGameBall);
  const gameBallsTotal = gameBalls.length;
  const gameBallsWon = gameBalls.filter((p) => isWinner(p, playerIndex)).length;

  const pressurePoints = servicePoints.filter(
    (p) => isBpAgainstServer(p) || isServerGameBall(p),
  );
  const pressureWon = pressurePoints.filter((p) => isWinner(p, playerIndex)).length;
  const resiliencePct =
    pressurePoints.length > 0 ? (pressureWon / pressurePoints.length) * 100 : null;

  return { gameBallsTotal, gameBallsWon, resiliencePct };
}
