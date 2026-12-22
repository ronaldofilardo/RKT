import { getOfflineDb, STORE_NAME } from "./use-offline-sync.db";

export interface PendingMatchSync {
  matchId: string;
  winnerId: string;
  finishedAt: string;
  timestamp: number;
  type: "MATCH_FINISH";
}

export async function getPendingPointsCountForMatch(matchId: string): Promise<number> {
  if (typeof window === "undefined" || typeof indexedDB === "undefined") return 0;
  try {
    const db = await getOfflineDb();
    if (!db.objectStoreNames.contains(STORE_NAME)) return 0;
    const pending = await db.getAllFromIndex(STORE_NAME, "status", "PENDING");
    const syncing = await db.getAllFromIndex(STORE_NAME, "status", "SYNCING");
    return [...pending, ...syncing].filter(
      (p) => (p as { matchId?: string }).matchId === matchId
    ).length;
  } catch {
    return 0;
  }
}

export async function hasPendingPointsForMatch(matchId: string): Promise<boolean> {
  const count = await getPendingPointsCountForMatch(matchId);
  return count > 0;
}

