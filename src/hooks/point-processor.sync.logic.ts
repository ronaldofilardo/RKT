import type { PointFlow } from "@/core/scoring/types";
import type { PointProcessorDeps } from "./point-processor.types";
import type { createApplySuccessResult } from "./point-processor.success.logic";

type ApplySuccessResult = ReturnType<typeof createApplySuccessResult>;

interface PointSyncFlowDeps {
  isOnline: boolean;
  pointSync: PointProcessorDeps["pointSync"];
  enqueue: PointProcessorDeps["enqueue"];
  fetchMatch: PointProcessorDeps["fetchMatch"];
  setError: PointProcessorDeps["setError"];
  pointSequenceRef: PointProcessorDeps["pointSequenceRef"];
  applySuccessResult: ApplySuccessResult;
  // S4b fix: acesso ao banner de fim de partida para o caminho MATCH_ALREADY_FINISHED
  setShowFinishedBanner: PointProcessorDeps["setShowFinishedBanner"];
}

function buildClientEventId(flow: PointFlow): string {
  return flow.clientEventId ??
    (typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`);
}

export function createSyncPointFlow({
  isOnline,
  pointSync,
  enqueue,
  fetchMatch,
  setError,
  pointSequenceRef,
  applySuccessResult,
  setShowFinishedBanner,
}: PointSyncFlowDeps) {
  const retryPointSync = async (
    flowWithClientEventId: PointFlow,
    retrySeq: number,
    clientEventId: string,
  ): Promise<{ handled: boolean; pointLogId?: string }> => {
    const retryResult = await pointSync.syncPointToServer(flowWithClientEventId, retrySeq, clientEventId);

    if (retryResult.success && retryResult.serverResponse?.scoreState) {
      setError(null);
      return { handled: true, pointLogId: applySuccessResult(retryResult.serverResponse) };
    }

    if (retryResult.needsMatchFinish) {
      await fetchMatch(true);
      setShowFinishedBanner(true);
      return { handled: true };
    }

    if (retryResult.isDeterministicError) {
      await fetchMatch(true);
      return { handled: false };
    }

    if (retryResult.needsResync) {
      await pointSync.queuePointForOffline(enqueue, flowWithClientEventId, retrySeq);
      setError(
        "Falha ao sincronizar com o servidor — o ponto foi salvo neste dispositivo e será reenviado automaticamente.",
      );
    } else if (retryResult.needsLogin) {
      await pointSync.queuePointForOffline(enqueue, flowWithClientEventId, retrySeq);
    }

    return { handled: false };
  };

  return async (
    flow: PointFlow,
    seq: number,
  ): Promise<{ handled: boolean; pointLogId?: string }> => {
    if (!isOnline) {
      const offlineClientEventId = buildClientEventId(flow);
      await pointSync.queuePointForOffline(
        enqueue,
        { ...flow, clientEventId: offlineClientEventId },
        seq,
      );
      return { handled: false };
    }

    const clientEventId = buildClientEventId(flow);
    const flowWithClientEventId: PointFlow = { ...flow, clientEventId };
    const result = await pointSync.syncPointToServer(flowWithClientEventId, seq, clientEventId);

    if (result.success && result.serverResponse?.scoreState) {
      return { handled: true, pointLogId: applySuccessResult(result.serverResponse) };
    }

    if (result.needsMatchFinish) {
      await fetchMatch(true);
      setShowFinishedBanner(true);
      return { handled: true };
    }

    if (result.isDeterministicError) {
      await fetchMatch(true);
      return { handled: false };
    }

    if (result.needsLogin) {
      await pointSync.queuePointForOffline(enqueue, flowWithClientEventId, seq);
      return { handled: false };
    }

    if (result.needsResync) {
      const retrySeq = result.sequenceConflict ? ++pointSequenceRef.current : seq;
      return retryPointSync(flowWithClientEventId, retrySeq, clientEventId);
    }

    return { handled: false };
  };
}
