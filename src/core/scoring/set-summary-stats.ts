import type { TimelinePoint, TennisFormat } from './types';
import type { GameErrorEntry } from './game-errors';
import { computeGameErrors } from './game-errors';
import { calculatePlayerStats } from './set-summary-errors.logic';
import type { SetSummaryReport } from './set-summary-stats.types';

export type { GameErrorEntry, SetSummaryReport };
export { computeGameErrors };

function resolveSetScore(
  setPoints: TimelinePoint[],
  fallbackScore?: { player1: number; player2: number; tiebreakScore?: { player1: number; player2: number } },
) {
  if (fallbackScore) return { p1Games: fallbackScore.player1, p2Games: fallbackScore.player2, tiebreakScore: fallbackScore.tiebreakScore };
  if (setPoints.length === 0) return { p1Games: 0, p2Games: 0, tiebreakScore: undefined };
  const last = setPoints[setPoints.length - 1];
  const tb = last.isTiebreak && last.gameScore ? { player1: last.gameScore.player1, player2: last.gameScore.player2 } : undefined;
  return { p1Games: last.gamesScore.player1, p2Games: last.gamesScore.player2, tiebreakScore: tb };
}

function resolveScoreWinner(p1: number, p2: number, tb?: { player1: number; player2: number }): 'player1' | 'player2' | null {
  if (p1 !== p2) return p1 > p2 ? 'player1' : 'player2';
  if (!tb) return null;
  return tb.player1 > tb.player2 ? 'player1' : 'player2';
}

function computeSetDurationMinutes(setPoints: TimelinePoint[]): number | undefined {
  if (setPoints.length < 2) return undefined;
  const firstTs = setPoints[0].recordedAt;
  const lastTs = setPoints[setPoints.length - 1].recordedAt;
  if (!firstTs || !lastTs) return undefined;
  const diff = new Date(lastTs).getTime() - new Date(firstTs).getTime();
  return !Number.isNaN(diff) && diff > 0 ? Math.max(1, Math.round(diff / 60000)) : undefined;
}

export function computeSetSummary(
  allPoints: TimelinePoint[],
  setNumber: number,
  fallbackScore?: { player1: number; player2: number; isTiebreak?: boolean; isCompleted?: boolean; tiebreakScore?: { player1: number; player2: number } },
  format?: TennisFormat,
): SetSummaryReport {
  const setPoints = allPoints.filter((p) => p.setNumber === setNumber);
  const { p1Games, p2Games, tiebreakScore } = resolveSetScore(setPoints, fallbackScore);
  const winnerByScore = resolveScoreWinner(p1Games, p2Games, tiebreakScore);
  const isCompleted = fallbackScore?.isCompleted ?? winnerByScore !== null;

  return {
    setNumber,
    isCompleted,
    score: { player1: p1Games, player2: p2Games, tiebreakScore },
    winner: isCompleted ? winnerByScore : null,
    totalPoints: setPoints.filter((p) => p.type !== 'FAULT_FIRST').length,
    durationMinutes: computeSetDurationMinutes(setPoints),
    player1: calculatePlayerStats(setPoints, 'player1', format),
    player2: calculatePlayerStats(setPoints, 'player2', format),
    gameErrors: computeGameErrors(setPoints),
  };
}
