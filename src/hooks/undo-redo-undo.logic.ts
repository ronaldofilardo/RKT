import type { ScoringState } from "@/core/scoring/types";
import type { UndoRedoDeps } from "./undo-redo.types";

function syncServeStateAfterUndo(
  newState: ScoringState,
  clearFirstServeError: UndoRedoDeps["clearFirstServeError"],
  setServeStep: UndoRedoDeps["setServeStep"],
) {
  if (newState.secondServe || newState.currentGame?.secondServe) {
    setServeStep("second");
  } else {
    clearFirstServeError();
    setServeStep("none");
  }
}

export function createUndoLastPoint(deps: UndoRedoDeps) {
  const {
    engineRef, isProcessingRef, debounceTimerRef, lastPointLogIdRef, pointSequenceRef,
    setScoreState, setPointsHistory, persistState, closeAll,
    clearFirstServeError, setServeStep, closeServeErrorModal, onUndoComplete, onProcessingSettled,
  } = deps;

  return async function undoLastPoint() {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
      isProcessingRef.current = false;
      clearFirstServeError();
      setServeStep("none");
      closeServeErrorModal();
      closeAll();
      return;
    }

    if (!engineRef.current || isProcessingRef.current) return;
    isProcessingRef.current = true;
    let attempted = false;
    try {
      const historyBefore = typeof engineRef.current.getPointHistory === "function"
        ? engineRef.current.getPointHistory()
        : [];
      const wasFaultFirst = historyBefore.length > 0 && historyBefore[historyBefore.length - 1]?.point?.type === "FAULT_FIRST";
      const undone = engineRef.current.undoLastPoint();
      if (!undone) return;
      attempted = true;

      // 1 clique = 1 evento: desfaz apenas a última entrada (pós-2º saque volta para "2º saque";
      // um 2º clique desfaz o FAULT_FIRST e volta para "1º saque").
      const newState = engineRef.current.getState() as ScoringState;
      setScoreState({ type: "UNDO", payload: newState });
      if (!wasFaultFirst) setPointsHistory((prev) => prev.slice(0, -1));
      syncServeStateAfterUndo(newState, clearFirstServeError, setServeStep);

      const pointLogIdToVoid = lastPointLogIdRef.current;
      const opts = { voidPointLogId: pointLogIdToVoid ?? undefined, voidLastPoint: !pointLogIdToVoid, isUndo: true };
      let result = await persistState(newState, "undo", opts);
      if (!result.success && result.needsResync) {
        result = await persistState(newState, "undo-retry", opts);
      }
      if (result.success) {
        lastPointLogIdRef.current = null;
        pointSequenceRef.current = Math.max(0, pointSequenceRef.current - 1);
        closeAll();
        onUndoComplete?.();
      }
    } finally {
      isProcessingRef.current = false;
      if (attempted) onProcessingSettled?.();
    }
  };
}
