import type { SpectatorView } from '@/core/spectate';

interface CacheEntry {
  expiresAt: number;
  promise: Promise<SpectatorView | null>;
}

const TTL_MS = 30_000;
const MAX_ENTRIES = 100;
const viewCache = new Map<string, CacheEntry>();

function buildCacheKey(matchId: string, rev: string, isViewerDirectlyInvolved: boolean): string {
  return `${matchId}|${rev}|${isViewerDirectlyInvolved ? '1' : '0'}`;
}

/**
 * Cache curto com coalescência de Promises para `buildFullSpectatorView`.
 * Rejeições removem a entrada imediatamente para não prender erros pelo TTL.
 */
export function getOrBuildSpectatorView(params: {
  matchId: string;
  rev: string;
  isViewerDirectlyInvolved?: boolean;
  build: () => Promise<SpectatorView | null>;
  nowMs?: number;
}): Promise<SpectatorView | null> {
  const { matchId, rev, isViewerDirectlyInvolved = false, build, nowMs = Date.now() } = params;
  const key = buildCacheKey(matchId, rev, isViewerDirectlyInvolved);
  const hit = viewCache.get(key);
  if (hit && hit.expiresAt > nowMs) return hit.promise;
  if (hit) viewCache.delete(key);

  if (viewCache.size >= MAX_ENTRIES) {
    const oldestKey = viewCache.keys().next().value;
    if (oldestKey !== undefined) viewCache.delete(oldestKey);
  }

  const promise = build().catch((err) => {
    viewCache.delete(key);
    throw err;
  });
  viewCache.set(key, { expiresAt: nowMs + TTL_MS, promise });
  return promise;
}

export function clearSpectatorViewCache(): void {
  viewCache.clear();
}
