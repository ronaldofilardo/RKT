import type { ScoringState, TennisFormat } from './types';
import { isBreakPoint, isGameBall, isSetBall } from './point-ball-context.logic';

export interface PointSnapshot {
  setNumber: number;
  isTiebreak: boolean;
  server: 'player1' | 'player2';
  gamesScore: { player1: number; player2: number };
  gameScore: { player1: number; player2: number };
  isBreakPoint: boolean;
  isGameBall: boolean;
  isSetBall: boolean;
  gameIsDeuce: boolean;
  gameAdvantage: 'player1' | 'player2' | null;
}

function resolveSnapshotSet(stateBefore: ScoringState | null) {
  const sets = Array.isArray(stateBefore?.sets) ? stateBefore.sets : [];
  const setsWon = (stateBefore?.setsWon?.player1 ?? 0) + (stateBefore?.setsWon?.player2 ?? 0);
  const isNextSetPending = sets.length > 0 && setsWon >= sets.length;
  const setNumber = isNextSetPending ? sets.length + 1 : Math.max(sets.length, 1);
  const currentSet = !isNextSetPending && sets.length > 0 ? sets[sets.length - 1] : undefined;
  return { setNumber, currentSet };
}

/**
 * Deriva o contexto de placar de um ponto a partir do estado do engine naquele instante.
 * `gamesScore` reflete sempre os games do set; `gameScore` usa tiebreakScore durante tiebreaks.
 */
export function derivePointSnapshot(stateBefore: ScoringState | null, format?: TennisFormat): PointSnapshot {
  const { setNumber, currentSet } = resolveSnapshotSet(stateBefore);
  const isTiebreak = Boolean(currentSet?.isTiebreak);
  const tb = isTiebreak ? currentSet?.tiebreakScore : null;
  const currentGame = stateBefore?.currentGame ?? { player1: 0, player2: 0, isDeuce: false, advantage: null };

  return {
    setNumber,
    isTiebreak,
    server: stateBefore?.server ?? 'player1',
    gamesScore: { player1: currentSet?.player1 ?? 0, player2: currentSet?.player2 ?? 0 },
    gameScore: tb ? { player1: tb.player1, player2: tb.player2 } : { player1: currentGame.player1, player2: currentGame.player2 },
    isBreakPoint: stateBefore ? isBreakPoint(stateBefore, format) : false,
    isGameBall: stateBefore ? isGameBall(stateBefore, format) : false,
    isSetBall: stateBefore ? isSetBall(stateBefore, setNumber, format) : false,
    gameIsDeuce: currentGame.isDeuce ?? false,
    gameAdvantage: currentGame.advantage ?? null,
  };
}
