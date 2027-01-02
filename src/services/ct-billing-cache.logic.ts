import type { CtAccessLevel } from './ct-billing-guard';

export const CT_ACCESS_CACHE_TTL_MS = 60_000;

interface CtCacheEntry {
  level: CtAccessLevel;
  readOnlyMessage?: string;
  at: number;
}

const ctAccessCache = new Map<string, CtCacheEntry>();

export function normalizeCtLookupId(raw: string): string {
  const withoutRole = raw.split('::')[0];
  return withoutRole.startsWith('ct_') ? withoutRole.slice(3) : withoutRole;
}

function getFreshEntry(ctId: string, now: number = Date.now()): CtCacheEntry | null {
  const key = normalizeCtLookupId(ctId);
  const hit = ctAccessCache.get(key);
  if (!hit) return null;
  if (now - hit.at >= CT_ACCESS_CACHE_TTL_MS) {
    ctAccessCache.delete(key);
    return null;
  }
  return hit;
}

export function getCachedCtAccess(ctId: string, now: number = Date.now()): CtAccessLevel | null {
  return getFreshEntry(ctId, now)?.level ?? null;
}

export function getCachedCtReadOnlyMessage(ctId: string, now: number = Date.now()): string | undefined {
  return getFreshEntry(ctId, now)?.readOnlyMessage;
}

export function setCachedCtAccess(
  ctId: string,
  level: CtAccessLevel,
  now: number = Date.now(),
  readOnlyMessage?: string,
): void {
  const key = normalizeCtLookupId(ctId);
  ctAccessCache.set(key, { level, at: now, ...(readOnlyMessage ? { readOnlyMessage } : {}) });
}

export function invalidateCtAccessCache(ctId?: string): void {
  if (ctId) {
    ctAccessCache.delete(normalizeCtLookupId(ctId));
  } else {
    ctAccessCache.clear();
  }
}
