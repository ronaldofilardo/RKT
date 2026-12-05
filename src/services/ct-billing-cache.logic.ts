import type { CtAccessLevel } from './ct-billing-guard';

export const CT_ACCESS_CACHE_TTL_MS = 60_000;

interface CtCacheEntry {
  level: CtAccessLevel;
  at: number;
}

const ctAccessCache = new Map<string, CtCacheEntry>();

export function getCachedCtAccess(ctId: string, now: number = Date.now()): CtAccessLevel | null {
  const hit = ctAccessCache.get(ctId);
  if (!hit) return null;
  if (now - hit.at >= CT_ACCESS_CACHE_TTL_MS) {
    ctAccessCache.delete(ctId);
    return null;
  }
  return hit.level;
}

export function setCachedCtAccess(ctId: string, level: CtAccessLevel, now: number = Date.now()): void {
  ctAccessCache.set(ctId, { level, at: now });
}

export function invalidateCtAccessCache(ctId?: string): void {
  if (ctId) {
    ctAccessCache.delete(ctId);
  } else {
    ctAccessCache.clear();
  }
}
