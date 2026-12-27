import type { TimelinePoint } from '@/core/scoring/types';

export function checkIsBreak(server: string, winner: 'PLAYER_1' | 'PLAYER_2'): boolean {
  return (
    (server === 'player1' && winner === 'PLAYER_2') ||
    (server === 'player2' && winner === 'PLAYER_1')
  );
}

export function isTransitionToNewGame(current: TimelinePoint, next: TimelinePoint): boolean {
  // Em tiebreak (incluindo Match Tiebreak), os pontos são contínuos; não há fim de game entre pontos.
  if (current.isTiebreak) return false;

  if (next.gamesScore.player1 !== current.gamesScore.player1) return true;
  if (next.gamesScore.player2 !== current.gamesScore.player2) return true;
  return (
    next.gameScore.player1 === 0 &&
    next.gameScore.player2 === 0 &&
    (current.gameScore.player1 > 0 || current.gameScore.player2 > 0)
  );
}

export function resolveTransitionWinner(
  current: TimelinePoint,
  next: TimelinePoint,
): 'PLAYER_1' | 'PLAYER_2' {
  if (next.gamesScore.player1 > current.gamesScore.player1) return 'PLAYER_1';
  if (next.gamesScore.player2 > current.gamesScore.player2) return 'PLAYER_2';
  return current.winner;
}

export function resolveTiebreakEntryScore(
  current: TimelinePoint,
  next: TimelinePoint,
  winner: 'PLAYER_1' | 'PLAYER_2',
): { player1: number; player2: number } {
  if (next.gamesScore.player1 > 0 || next.gamesScore.player2 > 0) {
    return { player1: next.gamesScore.player1, player2: next.gamesScore.player2 };
  }
  return {
    player1: current.gamesScore.player1 + (winner === 'PLAYER_1' ? 1 : 0),
    player2: current.gamesScore.player2 + (winner === 'PLAYER_2' ? 1 : 0),
  };
}

export function isSetDecidingPoint(point: TimelinePoint): boolean {
  const isP1 = point.winner === 'PLAYER_1';
  const myScore = isP1 ? point.gameScore.player1 : point.gameScore.player2;
  const opponentScore = isP1 ? point.gameScore.player2 : point.gameScore.player1;

  if (myScore >= 3 && myScore > opponentScore) return true;
  return myScore === 3 && opponentScore === 3 && Boolean(point.isGameBall || point.isSetBall);
}
