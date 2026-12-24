import type { PointFlow } from "@/core/scoring/types";
import type { PointProcessorDeps } from "./point-processor.types";
import type { createApplySuccessResult } from "./point-processor.success.logic";

const SYNC_QUEUED_MSG =
  "Falha ao sincronizar com o servidor — o ponto foi salvo neste dispositivo e será reenviado automaticamente.";

type ApplySuccessResult = ReturnType<typeof createApplySuccessResult>;

interface PointSyncFlowDeps {
  isOnline: boolean;
  pointSync: PointProcessorDeps["pointSync"];
  enqueue: PointProcessorDeps["enqueue"];
  fetchMatch: PointProcessorDeps["fetchMatch"];
  setError: PointProcessorDeps["setError"];
  pointSequenceRef: PointProcessorDeps["pointSequenceRef"];
  applySuccessResult: ApplySuccessResult;
  setShowFinishedBanner: PointProcessorDeps["setShowFinishedBanner"];
}

function buildClientEventId(flow: PointFlow): string {
  return flow.clientEventId ?? (typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`);
}

export function createSyncPointFlow({
  isOnline, pointSync, enqueue, fetchMatch, setError, pointSequenceRef, applySuccessResult, setShowFinishedBanner,
}: PointSyncFlowDeps) {
  const retryPointSync = async (flow: PointFlow, retrySeq: number, clientEventId: string) => {
    const res = await pointSync.syncPointToServer(flow, retrySeq, clientEventId);
    if (res.success && res.serverResponse?.scoreState) {
      setError(null);
      return { handled: true, pointLogId: applySuccessResult(res.serverResponse) };
    }
    if (res.needsMatchFinish) { await fetchMatch(true); setShowFinishedBanner(true); return { handled: true }; }
    if (res.isDeterministicError) { await fetchMatch(true); return { handled: false }; }
    if (res.needsResync || res.needsLogin) await pointSync.queuePointForOffline(enqueue, flow, retrySeq);
    if (res.needsResync) setError(SYNC_QUEUED_MSG);
    return { handled: false };
  };

  return async (flow: PointFlow, seq: number): Promise<{ handled: boolean; pointLogId?: string }> => {
    const clientEventId = buildClientEventId(flow);
    const flowWithId: PointFlow = { ...flow, clientEventId };
    if (!isOnline) { await pointSync.queuePointForOffline(enqueue, flowWithId, seq); return { handled: false }; }

    const res = await pointSync.syncPointToServer(flowWithId, seq, clientEventId);
    if (res.success && res.serverResponse?.scoreState) return { handled: true, pointLogId: applySuccessResult(res.serverResponse) };
    if (res.needsMatchFinish) { await fetchMatch(true); setShowFinishedBanner(true); return { handled: true }; }
    if (res.isDeterministicError) { await fetchMatch(true); return { handled: false }; }
    if (res.needsLogin) { await pointSync.queuePointForOffline(enqueue, flowWithId, seq); return { handled: false }; }
    if (res.needsResync && res.skipImmediateRetry) {
      await pointSync.queuePointForOffline(enqueue, flowWithId, seq);
      setError(SYNC_QUEUED_MSG);
      return { handled: false };
    }
    if (res.needsResync) return retryPointSync(flowWithId, res.sequenceConflict ? ++pointSequenceRef.current : seq, clientEventId);
    return { handled: false };
  };
}
