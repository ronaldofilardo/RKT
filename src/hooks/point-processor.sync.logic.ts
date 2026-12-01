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
  return async (
    flow: PointFlow,
    seq: number,
  ): Promise<{ handled: boolean; pointLogId?: string }> => {
    if (!isOnline) {
      const offlineClientEventId = buildClientEventId(flow);
      await pointSync.queuePointForOffline(enqueue, { ...flow, clientEventId: offlineClientEventId });
      return { handled: false };
    }

    const clientEventId = buildClientEventId(flow);
    const flowWithClientEventId: PointFlow = { ...flow, clientEventId };
    const result = await pointSync.syncPointToServer(flowWithClientEventId, seq, clientEventId);

    if (result.success && result.serverResponse?.scoreState) {
      return { handled: true, pointLogId: applySuccessResult(result.serverResponse) };
    }

    // S4b fix: o servidor respondeu 422 MATCH_ALREADY_FINISHED — a partida já
    // foi encerrada (race condition ou duplo clique no match point). Não
    // enfileirar offline nem tentar novamente. Buscar o estado final do servidor
    // e exibir o banner de encerramento para desbloquear a tela.
    if (result.needsMatchFinish) {
      await fetchMatch(true);
      setShowFinishedBanner(true);
      return { handled: true };
    }

    if (result.needsLogin) {
      await pointSync.queuePointForOffline(enqueue, flowWithClientEventId);
      return { handled: false };
    }

    if (result.needsResync) {
      await fetchMatch(true);
      const retrySeq = ++pointSequenceRef.current;
      const retryResult = await pointSync.syncPointToServer(flowWithClientEventId, retrySeq, clientEventId);

      if (retryResult.success && retryResult.serverResponse?.scoreState) {
        setError(null);
        return { handled: true, pointLogId: applySuccessResult(retryResult.serverResponse) };
      }

      // S4b fix: MATCH_ALREADY_FINISHED no retry também
      if (retryResult.needsMatchFinish) {
        await fetchMatch(true);
        setShowFinishedBanner(true);
        return { handled: true };
      }

      if (retryResult.needsResync) {
        await fetchMatch(true);
        await pointSync.queuePointForOffline(enqueue, flowWithClientEventId);
        setError(
          "Falha ao sincronizar com o servidor — o ponto foi salvo neste dispositivo e será reenviado automaticamente.",
        );
      } else if (retryResult.needsLogin) {
        await pointSync.queuePointForOffline(enqueue, flowWithClientEventId);
      }
    }

    return { handled: false };
  };
}
