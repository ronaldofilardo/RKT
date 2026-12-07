import type { TimelinePoint } from '@/core/scoring/types';

export interface CompletedGame {
  setNumber: number;
  server: 'player1' | 'player2';
  winner: 'PLAYER_1' | 'PLAYER_2';
  isTiebreak: boolean;
  startIdx: number;
  endIdx: number;
}

function hasScoreChangedInPoint(p: TimelinePoint): boolean {
  const pd = p.pointDetails as Record<string, any> | undefined;
  const sb = pd?.scoreBefore?.gameScore;
  const sa = pd?.scoreAfter?.gameScore;
  return Boolean(sb && sa && (sa.player1 !== sb.player1 || sa.player2 !== sb.player2));
}

function hasWinningGamePointBefore(p: TimelinePoint): boolean {
  const score = p.gameScore ?? { player1: 0, player2: 0 };
  const winnerBefore = p.winner === 'PLAYER_1' ? score.player1 : score.player2;
  const oppBefore = p.winner === 'PLAYER_1' ? score.player2 : score.player1;
  if (winnerBefore >= 40 && oppBefore < 40) return true;
  if (winnerBefore >= 3 && oppBefore <= 2 && winnerBefore < 15) return true;
  return Boolean(p.gameIsDeuce && winnerBefore === 3 && oppBefore === 3);
}

function isPointEndingGame(p: TimelinePoint): boolean {
  if (p.isTiebreak || hasScoreChangedInPoint(p) || p.isGameBall || p.isSetBall) return true;
  const winnerSide = p.winner === 'PLAYER_1' ? 'player1' : 'player2';
  return p.gameAdvantage === winnerSide || hasWinningGamePointBefore(p);
}

function resolveGameTransition(p: TimelinePoint, next: TimelinePoint | null): { ended: boolean; resetStart: boolean } {
  if (!next) return { ended: isPointEndingGame(p), resetStart: false };
  if (next.segmentBreak) {
    const ended = isPointEndingGame(p);
    return { ended, resetStart: !ended };
  }
  if (next.setNumber > p.setNumber || p.isTiebreak !== next.isTiebreak) return { ended: true, resetStart: false };
  const prevGames = (p.gamesScore?.player1 ?? 0) + (p.gamesScore?.player2 ?? 0);
  const nextGames = (next.gamesScore?.player1 ?? 0) + (next.gamesScore?.player2 ?? 0);
  return { ended: !p.isTiebreak && nextGames > prevGames, resetStart: false };
}

export function computeCompletedGames(points: TimelinePoint[]): CompletedGame[] {
  const games: CompletedGame[] = [];
  let gameStart = 0;

  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    const next = i < points.length - 1 ? points[i + 1] : null;
    const { ended, resetStart } = resolveGameTransition(p, next);
    if (resetStart) gameStart = i + 1;
    if (ended) {
      games.push({ setNumber: p.setNumber, server: p.server, winner: p.winner, isTiebreak: p.isTiebreak === true, startIdx: gameStart, endIdx: i });
      gameStart = i + 1;
    }
  }
  return games;
}
