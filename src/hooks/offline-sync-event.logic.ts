export interface OfflineSyncCompleteDetail {
  type?: "point" | "finish" | "comment";
  matchId?: string;
  matchIds?: string[];
}

export function shouldResyncMatchOnOfflineComplete(
  event: Event,
  matchId: string,
  isProcessing: boolean,
): boolean {
  if (isProcessing) return false;
  const detail = (event as CustomEvent<OfflineSyncCompleteDetail | undefined>).detail;
  if (!detail) return true;
  if (detail.type === "comment") return false;
  if (Array.isArray(detail.matchIds)) return detail.matchIds.includes(matchId);
  if (typeof detail.matchId === "string") return detail.matchId === matchId;
  return true;
}
