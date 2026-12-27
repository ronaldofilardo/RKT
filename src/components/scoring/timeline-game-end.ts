import type { TimelinePoint } from '@/core/scoring/types';
import {
  checkIsBreak,
  isSetDecidingPoint,
  isTransitionToNewGame,
  resolveTiebreakEntryScore,
  resolveTransitionWinner,
} from './timeline-game-end.logic';

export { isSetDecidingPoint };

export interface GameEndInfo {
  isGameEnd: boolean;
  gameFinalScore: { player1: number; player2: number };
  winner: 'PLAYER_1' | 'PLAYER_2';
  isBreak: boolean;
  /** true quando este game-end marca a ENTRADA no tiebreak do set (ex: 6x6 ou 9x9). */
  isTiebreakEntry: boolean;
}

function buildTiebreakEntryInfo(current: TimelinePoint, next: TimelinePoint): GameEndInfo {
  const winner = resolveTransitionWinner(current, next);
  return {
    isGameEnd: true,
    gameFinalScore: resolveTiebreakEntryScore(current, next, winner),
    winner,
    isBreak: checkIsBreak(current.server, winner),
    isTiebreakEntry: true,
  };
}

function onTransitionGameEnd(current: TimelinePoint, next: TimelinePoint): GameEndInfo | null {
  if (!isTransitionToNewGame(current, next)) return null;

  const winner = resolveTransitionWinner(current, next);
  const isTiebreakEntry = !current.isTiebreak && next.isTiebreak === true;

  return {
    isGameEnd: true,
    gameFinalScore: isTiebreakEntry
      ? resolveTiebreakEntryScore(current, next, winner)
      : { player1: next.gamesScore.player1, player2: next.gamesScore.player2 },
    winner,
    isBreak: checkIsBreak(current.server, winner),
    isTiebreakEntry,
  };
}

function onLastPointOfSetGameEnd(currentPoint: TimelinePoint): GameEndInfo | null {
  if (!isSetDecidingPoint(currentPoint)) return null;

  const w = currentPoint.winner;
  const isTb = currentPoint.isTiebreak;
  return {
    isGameEnd: true,
    gameFinalScore: {
      player1: isTb
        ? currentPoint.gameScore.player1
        : currentPoint.gamesScore.player1 + (w === 'PLAYER_1' ? 1 : 0),
      player2: isTb
        ? currentPoint.gameScore.player2
        : currentPoint.gamesScore.player2 + (w === 'PLAYER_2' ? 1 : 0),
    },
    winner: w,
    isBreak: checkIsBreak(currentPoint.server, w),
    isTiebreakEntry: false,
  };
}

export function getGameEndInfo(
  currentPoint: TimelinePoint,
  nextPoint: TimelinePoint | null | undefined,
  isLastPointOfSet: boolean,
): GameEndInfo | null {
  if (nextPoint?.segmentBreak) return null;

  if (isLastPointOfSet && !currentPoint.isTiebreak) {
    return onLastPointOfSetGameEnd(currentPoint);
  }

  if (nextPoint) {
    // Entrada em tiebreak: gamesScore contém os games reais do set.
    if (!currentPoint.isTiebreak && nextPoint.isTiebreak) {
      return buildTiebreakEntryInfo(currentPoint, nextPoint);
    }
    return onTransitionGameEnd(currentPoint, nextPoint);
  }

  return null;
}
