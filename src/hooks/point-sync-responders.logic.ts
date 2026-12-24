import { logger } from "@/lib/logger";
import type { PointSyncResult, VersionConflictBody, ErrorResponseBody } from "./point-sync.types";

export async function respondWithApiSuccess(res: Response): Promise<PointSyncResult> {
  try {
    const data = await res.json();
    return {
      success: true,
      needsResync: false,
      serverResponse: data,
    };
  } catch (err) {
    logger.point.parseResponseError(err);
    return { success: true, needsResync: false };
  }
}

export async function respondWithConflict(
  res: Response,
  pointSequenceRef: React.MutableRefObject<number>,
  _setError: (msg: string) => void,
): Promise<PointSyncResult> {
  let sequenceConflict = false;
  try {
    const errData = (await res.json()) as VersionConflictBody;
    if (errData.error === "SEQUENCE_CONFLICT" && typeof errData.expectedSequence === "number") {
      pointSequenceRef.current = errData.expectedSequence - 1;
      sequenceConflict = true;
    }
  } catch (e) {
    logger.warn("[syncPointToServer] Falha ao parsear body do 409:", e);
  }
  logger.warn("[syncPointToServer] Conflito de sequência (409) — ressincronizando");
  return { success: false, needsResync: true, sequenceConflict };
}

export async function respondWithApiError(
  res: Response,
  setError: (msg: string) => void,
): Promise<PointSyncResult> {
  let errorCode: string | undefined;
  let errorMsg = `Erro ao registrar ponto (${res.status})`;

  try {
    const errData = (await res.json()) as ErrorResponseBody;
    logger.point.responseError(res.status, errData);
    errorCode = errData.error;
    if (errorCode) {
      errorMsg = `Erro: ${errorCode} — ${errData.message || "sincronizando..."}`;
    }
  } catch (e) {
    const text = await res.text();
    logger.point.responseErrorText(res.status, text);
  }

  // S4b fix: 422 MATCH_ALREADY_FINISHED significa que a partida já foi
  // encerrada no servidor (race condition ou duplo clique). Não enfileirar
  // nem tentar novamente — apenas buscar o estado final e exibir o banner.
  if (res.status === 422 && errorCode === "MATCH_ALREADY_FINISHED") {
    return { success: false, needsResync: false, needsMatchFinish: true };
  }

  if ([400, 403, 404, 422].includes(res.status)) {
    setError(errorMsg);
    return { success: false, needsResync: false, isDeterministicError: true };
  }

  setError(errorMsg);
  return { success: false, needsResync: true };
}

export async function respondUnauthorized(
  setError: (msg: string) => void,
): Promise<PointSyncResult> {
  setError("Sessão expirada — o ponto foi salvo localmente. Faça login novamente para sincronizar.");
  return { success: false, needsResync: false, needsLogin: true };
}

export function reportFetchFailure(err: unknown, setError: (msg: string) => void): PointSyncResult {
  if (err instanceof Error && err.name === "AbortError") {
    logger.point.requestTimeout();
    setError("Tempo esgotado — sincronizando placar...");
  } else {
    logger.point.requestError(err);
    setError("Erro de conexão — sincronizando...");
  }
  return { success: false, needsResync: true, skipImmediateRetry: true };
}
