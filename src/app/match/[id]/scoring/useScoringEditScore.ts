"use client";

import { useCallback } from "react";
import type { SetEditData } from "@/core/scoring/edit-score-domain";
import type { useSessionManager } from "@/hooks/useSessionManager";
import type { ScoringPageState } from "./useScoringPageState";
import { deriveEditScoreCurrentSets } from "./scoring-page-derived-edit-score.logic";

interface ScoringEditScoreParams {
  state: ScoringPageState;
  originalHandleEditScore: ReturnType<typeof useSessionManager>["openEditScoreModal"];
}

export function useScoringEditScore({
  state,
  originalHandleEditScore,
}: ScoringEditScoreParams) {
  const { engineRef, match, clearPendingEdit, close, fetchTimelinePoints, setDoublesEditScoreNonce } =
    state;

  const openEditScoreModal = useCallback(
    async (setResults: SetEditData[], server: "player1" | "player2", note?: string) => {
      const result = await originalHandleEditScore(setResults, server, undefined, note);
      if (result.ok) {
        void fetchTimelinePoints?.()?.catch(() => {});
        const isFinished = Boolean(engineRef.current?.getState().isFinished);
        if (match?.matchType === "DOUBLES" && !isFinished) {
          setDoublesEditScoreNonce((prev) => prev + 1);
        }
      }
      return result;
    },
    [originalHandleEditScore, fetchTimelinePoints, engineRef, match?.matchType, setDoublesEditScoreNonce],
  );

  const cancelEditScore = useCallback(() => {
    clearPendingEdit();
    close();
  }, [clearPendingEdit, close]);

  const refreshEditScoreFloor = useCallback(async () => {
    if (!engineRef.current || !match) return null;
    const currentState = engineRef.current.getState();
    return deriveEditScoreCurrentSets(currentState, match.format);
  }, [engineRef, match]);

  return {
    openEditScoreModal,
    cancelEditScore,
    refreshEditScoreFloor,
  };
}
