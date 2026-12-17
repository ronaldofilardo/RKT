import type { TimelinePoint, TennisFormat } from '@/core/scoring/types';
import {
  isDecisivePoint,
  isTimelineBreakPoint,
  isTimelineGamePoint,
  isTimelineSetPoint,
} from './pressure-point-eval.logic';

export interface DecisivePressureSummary {
  won: number;
  total: number;
  wonPct: number;
}

function isDecisiveSituation(
  p: TimelinePoint,
  playerIndex: 1 | 2,
  oppIndex: 1 | 2,
  format?: TennisFormat,
): boolean {
  return (
    Boolean(p.isBreakPoint) ||
    isTimelineBreakPoint(p, playerIndex, format) ||
    isTimelineBreakPoint(p, oppIndex, format) ||
    isTimelineGamePoint(p, playerIndex, format) ||
    isTimelineGamePoint(p, oppIndex, format) ||
    isTimelineSetPoint(p, playerIndex, format) ||
    isTimelineSetPoint(p, oppIndex, format) ||
    isDecisivePoint(p, format)
  );
}

/**
 * Calcula pontos ganhos e totais em situações decisivas (união deduplicada de
 * Break Points, Set/Match Points, Game Points de ambos os lados e No-Ad).
 */
export function computeDecisivePressurePoints(
  points: TimelinePoint[],
  playerIndex: 1 | 2,
  format?: TennisFormat,
): DecisivePressureSummary {
  const oppIndex: 1 | 2 = playerIndex === 1 ? 2 : 1;
  const winner = `PLAYER_${playerIndex}` as const;
  let won = 0;
  let total = 0;

  for (const p of points) {
    if (p.type === 'FAULT_FIRST') continue;
    if (!isDecisiveSituation(p, playerIndex, oppIndex, format)) continue;
    total++;
    if (p.winner === winner) won++;
  }

  return { won, total, wonPct: total > 0 ? (won / total) * 100 : 0 };
}
