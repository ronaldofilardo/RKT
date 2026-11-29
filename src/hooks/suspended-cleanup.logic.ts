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

/**
 * Encerra o retomar: calcula o piso de games (engine > snapshot > scoreState
 * do banco) e limpa o suspendedSession.
 * Se o último set já estiver concluído, o piso do próximo set é nulo.
 */
export function cleanupAfterResume(ctx: CleanupCtx): void {
  const { engineRef, suspendedSession, match, setFloorCurrentSets, setSuspendedSession } = ctx;
  const format = match?.format as TennisFormat | undefined;

  const engineState: ScoringState | null = engineRef.current?.getState() ?? null;
  const lastSet = engineState?.sets?.[engineState.sets.length - 1];
  const lastSetIndex = (engineState?.sets?.length ?? 1) - 1;
  const isEngineLastSetCompleted = Boolean(
    lastSet && isSetCompleted(lastSet, format, lastSetIndex, engineState?.setsWon)
  );

  let currentFloorSets = (lastSet && !isEngineLastSetCompleted)
    ? (lastSet.isTiebreak && lastSet.tiebreakScore
        ? { player1: lastSet.tiebreakScore.player1, player2: lastSet.tiebreakScore.player2 }
        : { player1: lastSet.player1, player2: lastSet.player2 })
    : null;

  if (!currentFloorSets && suspendedSession?.bankScoreState?.sets) {
    const bankSets = suspendedSession.bankScoreState.sets;
    const bankLast = bankSets[bankSets.length - 1];
    const isBankCompleted = Boolean(
      bankLast && isSetCompleted(bankLast, format, bankSets.length - 1, suspendedSession.bankScoreState.setsWon)
    );
    if (bankLast && !isBankCompleted) {
      currentFloorSets = { player1: bankLast.player1, player2: bankLast.player2 };
    }
  }

  if (!currentFloorSets && match?.scoreState) {
    try {
      const bankState = typeof match.scoreState === 'string'
        ? JSON.parse(match.scoreState)
        : match.scoreState;

      const bankSets = bankState?.sets;
      const bankLastSet = bankSets?.[bankSets.length - 1];
      const isBankCompleted = Boolean(
        bankLastSet && isSetCompleted(bankLastSet, format, (bankSets?.length ?? 1) - 1, bankState?.setsWon)
      );
      if (bankLastSet && !isBankCompleted) {
        currentFloorSets = {
          player1: bankLastSet.player1,
          player2: bankLastSet.player2,
        };
        logger.log('[useSuspendedSession] Floor fallback from bank:', currentFloorSets);
      }
    } catch (err) {
      logger.error('[useSuspendedSession] Failed to parse bank scoreState:', err);
    }
  }

  setFloorCurrentSets(currentFloorSets);
  setSuspendedSession(null);
}
