import { TIMEOUTS } from './constants';
import { logger } from './logger';

const LOCK_KEY = "pendingMatchSyncs.lock";

export function acquireLocalStorageLockToken(lockKey = LOCK_KEY): string | null {
  if (typeof window === "undefined") return null;
  try {
    const now = Date.now();
    const raw = localStorage.getItem(lockKey);
    const existing = raw ? Number(raw.includes(":") ? raw.split(":")[0] : raw) : 0;
    if (existing && now - existing < TIMEOUTS.LOCK_TTL_MS) {
      return null;
    }
    const token = `${now}:${Math.random().toString(36).slice(2)}`;
    localStorage.setItem(lockKey, token);
    if (localStorage.getItem(lockKey) !== token) {
      return null;
    }
    return token;
  } catch {
    return null;
  }
}

export function acquireLocalStorageLock(): boolean {
  return acquireLocalStorageLockToken() !== null;
}

export function releaseLocalStorageLock(token?: string, lockKey = LOCK_KEY): void {
  if (typeof window === "undefined") return;
  try {
    if (token && localStorage.getItem(lockKey) !== token) return;
    localStorage.removeItem(lockKey);
  } catch (error) {
    logger.warn('[OFFLINE SYNC] Falha ao liberar lock no localStorage:', error);
  }
}

export function withLocalStorageLock<T>(fn: () => Promise<T>): Promise<T> {
  const token = acquireLocalStorageLockToken();
  if (!token) {
    return Promise.reject(new Error("LOCK_HELD"));
  }
  return fn().finally(() => releaseLocalStorageLock(token));
}

export function readPendingMatchSyncs<T>(): T[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem("pendingMatchSyncs") || "[]") as T[];
  } catch {
    return [];
  }
}

export function writePendingMatchSyncs<T>(items: T[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem("pendingMatchSyncs", JSON.stringify(items));
  } catch (error) {
    logger.warn('[OFFLINE SYNC] Falha ao gravar pendências no localStorage (quota?):', error);
  }
}

export function appendPendingMatchSync<T extends { matchId?: string }>(item: T): void {
  if (typeof window === "undefined") return;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const items = readPendingMatchSyncs<T>();
      const isDuplicate = item.matchId
        ? items.some((existing) => existing.matchId === item.matchId)
        : false;
      if (!isDuplicate) {
        items.push(item);
        writePendingMatchSyncs(items);
      }
      return;
    } catch {
      if (attempt === 1) return;
    }
  }
}
