import { logger } from './logger';

/** Validade do cache de ator por instância (mantido em 60 s para `access-actor-cache.logic.ts`). */
export const SESSION_CACHE_TTL_MS = 60_000;

/** TTL do cache de `sessionVersion`: 0 garante revogação imediata entre instâncias serverless. */
export const SESSION_VERSION_CACHE_TTL_MS = 0;

export type SessionCheckStatus = 'CURRENT' | 'REVOKED' | 'INVALID';

interface SessionState {
  sessionVersion: number;
  isActive: boolean;
}

interface CacheEntry {
  state: SessionState | null;
  at: number;
}

const cache = new Map<string, CacheEntry>();

async function loadState(userId: string): Promise<SessionState | null> {
  const { prisma } = await import('./prisma');
  return prisma.user.findUnique({
    where: { id: userId },
    select: { sessionVersion: true, isActive: true },
  });
}

async function getState(userId: string, now: number): Promise<SessionState | null> {
  if (SESSION_VERSION_CACHE_TTL_MS > 0) {
    const hit = cache.get(userId);
    if (hit && now - hit.at < SESSION_VERSION_CACHE_TTL_MS) return hit.state;
  }
  const state = await loadState(userId);
  if (SESSION_VERSION_CACHE_TTL_MS > 0) {
    cache.set(userId, { state, at: now });
  }
  return state;
}

/**
 * Classifica o status da sessão (fail-closed):
 * - `CURRENT`: conta ativa e `sv >= sessionVersion`.
 * - `REVOKED`: conta ativa, porém `sv < sessionVersion` (encerrada em outro acesso/logout/senha).
 * - `INVALID`: sem `sv`, conta inativa/inexistente ou erro de banco.
 */
export async function checkSessionStatus(
  userId: string,
  sv: number | undefined,
  now: number = Date.now(),
): Promise<SessionCheckStatus> {
  if (sv === undefined) return 'INVALID';
  try {
    const state = await getState(userId, now);
    if (!state || !state.isActive) return 'INVALID';
    return sv >= state.sessionVersion ? 'CURRENT' : 'REVOKED';
  } catch (error) {
    logger.error('[SESSION] Falha ao conferir sessionVersion; sessão rejeitada (fail-closed):', error);
    return 'INVALID';
  }
}

export async function isSessionCurrent(
  userId: string,
  sv: number | undefined,
  now: number = Date.now(),
): Promise<boolean> {
  return (await checkSessionStatus(userId, sv, now)) === 'CURRENT';
}

/** Esquece o estado em cache (usar após trocar senha/vínculo/suspender). */
export function invalidateSessionCache(userId?: string): void {
  if (userId) cache.delete(userId);
  else cache.clear();
}
