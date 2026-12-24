import { logger } from '@/lib/logger';
import type { ScoringState } from '@/core/scoring/types';
import type { MatchData } from '@/hooks/useScoringHandlers';
import type { SuspendedSessionState } from './useSessionManager';
import { isSetCompleted } from '@/core/scoring/set-completed.logic';
import type { TennisFormat } from '@/lib/matchConfig';

interface CleanupCtx {
  engineRef: React.MutableRefObject<import('@/core/scoring/engine').ScoringEngine | null>;
  suspendedSession: SuspendedSessionState | null;
  match: MatchData | null;
  setFloorCurrentSets: (sets: { player1: number; player2: number } | null) => void;
  setSuspendedSession: (state: SuspendedSessionState | null) => void;
}

function floorFromIncompleteSet(
  sets: Array<{ player1: number; player2: number; isTiebreak?: boolean; tiebreakScore?: { player1: number; player2: number } | null }> | undefined,
  setsWon: { player1: number; player2: number } | undefined,
  format: TennisFormat | undefined,
  useTiebreakScore: boolean,
): { player1: number; player2: number } | null {
  if (!sets || sets.length === 0) return null;
  const lastSet = sets[sets.length - 1];
  if (isSetCompleted(lastSet, format, sets.length - 1, setsWon)) return null;
  if (useTiebreakScore && lastSet.isTiebreak && lastSet.tiebreakScore) {
    return { player1: lastSet.tiebreakScore.player1, player2: lastSet.tiebreakScore.player2 };
  }
  return { player1: lastSet.player1, player2: lastSet.player2 };
}

function floorFromBankScoreState(raw: unknown, format: TennisFormat | undefined): { player1: number; player2: number } | null {
  if (!raw) return null;
  try {
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    const floor = floorFromIncompleteSet(parsed?.sets, parsed?.setsWon, format, false);
    if (floor) logger.log('[useSuspendedSession] Floor fallback from bank:', floor);
    return floor;
  } catch (err) {
    logger.error('[useSuspendedSession] Failed to parse bank scoreState:', err);
    return null;
  }
}

/**
 * Encerra o retomar: calcula o piso de games (engine > snapshot > scoreState do banco)
 * e limpa o suspendedSession.
 */
export function cleanupAfterResume(ctx: CleanupCtx): void {
  const format = ctx.match?.format as TennisFormat | undefined;
  const engineState: ScoringState | null = ctx.engineRef.current?.getState() ?? null;
  const fromEngine = floorFromIncompleteSet(engineState?.sets, engineState?.setsWon, format, true);
  const fromSnapshot = floorFromIncompleteSet(ctx.suspendedSession?.bankScoreState?.sets, ctx.suspendedSession?.bankScoreState?.setsWon, format, false);
  const currentFloorSets = fromEngine ?? fromSnapshot ?? floorFromBankScoreState(ctx.match?.scoreState, format);

  ctx.setFloorCurrentSets(currentFloorSets);
  ctx.setSuspendedSession(null);
}
