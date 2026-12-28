import type { IDBPDatabase } from "idb";
import { acquireLocalStorageLockToken, releaseLocalStorageLock } from "@/lib/offlineStorageSync";
import { STORE_NAME } from "./use-offline-sync.db";
import {
  ensureMatchSequence,
  createPointRequest,
  markActionSynced,
  markActionPending,
} from "./use-offline-sync.logic";
import { OfflineSyncUnauthorizedError } from "./offline-sync-sequence.logic";
import { handleOfflinePointResponse, pauseActionForAuth } from "./offline-sync-response.logic";

const POINT_QUEUE_LOCK_KEY = "offlinePointQueue.lock";

export { dispatchStuckEventIfNeeded } from "./use-offline-sync.stuck";

export async function flushOfflineQueue(db: IDBPDatabase): Promise<string[]> {
  const lockToken = typeof window !== "undefined" ? acquireLocalStorageLockToken(POINT_QUEUE_LOCK_KEY) : "ssr";
  if (typeof window !== "undefined" && !lockToken) return [];
  try {
    return await runLockedOfflineFlush(db);
  } finally {
    if (typeof window !== "undefined" && lockToken) releaseLocalStorageLock(lockToken, POINT_QUEUE_LOCK_KEY);
  }
}

async function runLockedOfflineFlush(db: IDBPDatabase): Promise<string[]> {
  const syncedMatchIds = new Set<string>();

  // Resgata ações SYNCING que podem ter ficado orfãs em aberturas/fechamentos inesperados
  const syncing = await db.getAllFromIndex(STORE_NAME, "status", "SYNCING");
  for (const action of syncing) {
    await db.put(STORE_NAME, { ...action, status: "PENDING" });
  }

  const pending = await db.getAllFromIndex(STORE_NAME, "status", "PENDING");
  const failed = await db.getAllFromIndex(STORE_NAME, "status", "FAILED");
  const toSync = [...pending, ...failed].sort((a, b) => a.timestamp - b.timestamp);

  const matchSequences = new Map<string, number>();
  const failedMatches = new Set<string>();
  const authPausedMatches = new Set<string>();

  for (const action of toSync) {
    if (failedMatches.has(action.matchId) || authPausedMatches.has(action.matchId)) continue;
    try {
      const currentSequence = await ensureMatchSequence(action.matchId, matchSequences);
      const targetSequence =
        typeof action.payload.sequenceNumber === "number"
          ? action.payload.sequenceNumber
          : currentSequence + 1;

      await db.put(STORE_NAME, { ...action, status: "SYNCING" });

      const response = await fetch(
        `/api/matches/${action.matchId}/point`,
        createPointRequest(action, targetSequence),
      );

      if (response.ok) {
        await markActionSynced(db, action, Math.max(currentSequence, targetSequence), matchSequences);
        syncedMatchIds.add(action.matchId);
        continue;
      }

      const outcome = await handleOfflinePointResponse({
        db,
        action,
        response,
        sequences: matchSequences,
      });
      if (outcome === "synced" || outcome === "discarded") {
        syncedMatchIds.add(action.matchId);
      } else if (outcome === "auth_paused") {
        authPausedMatches.add(action.matchId);
      } else {
        failedMatches.add(action.matchId);
      }
    } catch (err) {
      if (err instanceof OfflineSyncUnauthorizedError) {
        await pauseActionForAuth(db, action);
        authPausedMatches.add(action.matchId);
        continue;
      }
      await markActionPending(db, action);
      failedMatches.add(action.matchId);
    }
  }

  return Array.from(syncedMatchIds);
}
