import type { ScoringState } from "@/core/scoring/types";
import { logger } from "@/lib/logger";
import { PERSIST, calculateBackoffDelay } from "@/lib/constants";
import type { PersistStateOptions, ErrorResponseBody, SuccessResponseBody } from "./persistence.types";
import { readConflict, handleVersionConflict } from "./persistence-conflict.logic";

export type PersistResult = { success: boolean; needsResync?: boolean; conflict?: boolean; version?: number; status?: number; code?: string };

const DETERMINISTIC_HTTP = new Set([400, 403, 404, 422]);
const RETRYABLE_HTTP = new Set([408, 429]);

function buildPersistBody(state: ScoringState, label: string, version: number | null | undefined, options: PersistStateOptions): string {
  const allowScoreEdit = options.allowScoreEdit ?? (label === "edit-score" || label === "undo");
  return JSON.stringify({
    state: state.isFinished ? "FINISHED" : "IN_PROGRESS",
    // Persiste apenas `{ state, history: [] }`; histórico vem de PointLog + MatchScoreEdit.
    scoreState: { state, history: [] },
    version,
    allowScoreEdit,
    isManualScoreEdit: options.isManualScoreEdit,
    note: options.note,
    voidPointLogId: options.voidPointLogId,
    voidLastPoint: options.voidLastPoint,
    isUndo: options.isUndo ?? (label === "undo" || label === "undo-retry"),
    initialServerId: options.initialServerId,
    ...(options.doublesSetup ? { doublesSetup: options.doublesSetup } : {}),
  });
}

async function handleNonOkPersistResponse(response: Response, label: string): Promise<PersistResult> {
  const errorBody = (await response.json().catch(() => null)) as ErrorResponseBody | null;
  logger.persist.httpError(label, response.status, errorBody);
  const nonRetryable = DETERMINISTIC_HTTP.has(response.status) || (!RETRYABLE_HTTP.has(response.status) && response.status < 500);
  if (nonRetryable) return { success: false, status: response.status, code: errorBody?.error };
  throw new Error(`HTTP ${response.status}${errorBody?.error ? `: ${errorBody.error}` : ""}`);
}

export async function persistStateWithRetry(state: ScoringState, label: string, options: PersistStateOptions): Promise<PersistResult> {
  const { matchId, match, tokenRef, setError } = options;
  if (!match) return { success: false };

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(tokenRef.current ? { authorization: `Bearer ${tokenRef.current}` } : {}),
  };

  for (let attempt = 1; attempt <= PERSIST.MAX_RETRIES; attempt++) {
    try {
      const response = await fetch(`/api/matches/${matchId}/state`, {
        method: "PATCH", credentials: "include", headers, body: buildPersistBody(state, label, match.version, options),
      });
      if (response.status === 409) return await handleVersionConflict(label, options, match, await readConflict(response));
      if (!response.ok) return await handleNonOkPersistResponse(response, label);
      const successData = (await response.json().catch(() => ({}))) as SuccessResponseBody;
      return { success: true, version: successData.version };
    } catch (err) {
      logger.persist.attemptFailed(label, attempt, PERSIST.MAX_RETRIES, err);
      if (attempt === PERSIST.MAX_RETRIES) {
        logger.persist.maxRetriesExhausted(label);
        if (label !== "edit-score") setError(`Erro ao sincronizar placar (${label})`);
      } else {
        const delay = calculateBackoffDelay(attempt);
        logger.persist.retrying(label, delay);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }
  return { success: false };
}
