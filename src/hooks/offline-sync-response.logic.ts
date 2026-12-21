import type { IDBPDatabase } from "idb";
import type { QueuedAction } from "@/schemas/contracts";
import { logger } from "@/lib/logger";
import { STORE_NAME } from "./offline-sync-store.data";
import {
  markActionPausedForAuth,
  markActionPendingOrFailed,
} from "./offline-sync-marks.logic";
import { retrySequenceConflict } from "./offline-sync-sequence.logic";

const DETERMINISTIC_DROP_STATUSES = new Set([400, 403, 404, 422]);

export type OfflinePointOutcome = "synced" | "discarded" | "auth_paused" | "failed";

type SequenceConflictError = { error?: string; expectedSequence?: number };

export async function pauseActionForAuth(
  db: IDBPDatabase,
  action: QueuedAction,
): Promise<void> {
  await markActionPausedForAuth(db, action);
  window.dispatchEvent(
    new CustomEvent("offline-sync-auth-required", { detail: { matchId: action.matchId } }),
  );
}

async function handleConflictResponse(
  db: IDBPDatabase,
  action: QueuedAction,
  response: Response,
  sequences: Map<string, number>,
): Promise<OfflinePointOutcome> {
  const errorData = (await response.json().catch(() => ({}))) as SequenceConflictError;
  if (
    errorData.error === "SEQUENCE_CONFLICT" &&
    typeof errorData.expectedSequence === "number"
  ) {
    const queuedSeq = action.payload.sequenceNumber;
    if (typeof queuedSeq === "number" && errorData.expectedSequence > queuedSeq) {
      logger.warn("[flush] Descartando ponto suplantado (anti-ponto-fantasma)", {
        matchId: action.matchId,
        queuedSeq,
        expectedSequence: errorData.expectedSequence,
      });
      await db.delete(STORE_NAME, action.id);
      sequences.set(action.matchId, errorData.expectedSequence - 1);
      return "discarded";
    }
    const retried = await retrySequenceConflict(db, action, response, sequences, errorData);
    if (retried) return "synced";
  }
  await markActionPendingOrFailed(db, action);
  return "failed";
}

export async function handleOfflinePointResponse(params: {
  db: IDBPDatabase;
  action: QueuedAction;
  response: Response;
  sequences: Map<string, number>;
}): Promise<OfflinePointOutcome> {
  const { db, action, response, sequences } = params;

  if (response.status === 401) {
    await pauseActionForAuth(db, action);
    return "auth_paused";
  }

  if (DETERMINISTIC_DROP_STATUSES.has(response.status)) {
    logger.warn("[flush] Descartando ponto com erro determinístico", {
      matchId: action.matchId,
      status: response.status,
    });
    await db.delete(STORE_NAME, action.id);
    return "discarded";
  }

  if (response.status === 409) {
    return handleConflictResponse(db, action, response, sequences);
  }

  await markActionPendingOrFailed(db, action);
  return "failed";
}
