import type { AuthMePayload } from './auth-me-client.types';

export type { AuthMePayload } from './auth-me-client.types';

/**
 * Deduplica chamadas concorrentes a `/api/auth/me`.
 * Vários componentes montam juntos (chrome, hooks de página) e disparam a mesma
 * requisição; compartilhar a promise em andamento evita uma ida extra ao banco.
 */
let inFlight: Promise<AuthMePayload | null> | null = null;
let cached: AuthMePayload | null = null;
let cachedAt = 0;
let lastUnauthorized = false;
let lastAuthErrorCode: string | null = null;
const CACHE_TTL_MS = 30_000;
const listeners = new Set<(data: AuthMePayload | null) => void>();

export function subscribeAuthMe(listener: (data: AuthMePayload | null) => void): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

function notifyAuthMeListeners(data: AuthMePayload | null): void {
  listeners.forEach((fn) => fn(data));
}

async function handleAuthMeResponse(res: Response): Promise<AuthMePayload | null> {
  lastUnauthorized = res.status === 401;
  if (res.status === 401) {
    const body = await res.json().catch(() => null);
    lastAuthErrorCode = typeof body?.code === 'string' ? body.code : null;
    return null;
  }
  lastAuthErrorCode = null;
  return res.ok ? (res.json() as Promise<AuthMePayload>) : null;
}

export function fetchAuthMe(): Promise<AuthMePayload | null> {
  if (cached && Date.now() - cachedAt < CACHE_TTL_MS) {
    return Promise.resolve(cached);
  }
  if (inFlight) return inFlight;
  const request = fetch('/api/auth/me', { cache: 'no-store' })
    .then(handleAuthMeResponse)
    .then((data) => {
      if (data) {
        cached = data;
        cachedAt = Date.now();
        notifyAuthMeListeners(data);
      }
      return data;
    })
    .catch(() => null)
    .finally(() => {
      if (inFlight === request) inFlight = null;
    });
  inFlight = request;
  return request;
}

/** Limpa o cache em memória de `/api/auth/me` sem disparar uma nova requisição. */
export function clearAuthMeCache(): void {
  inFlight = null;
  cached = null;
  cachedAt = 0;
  lastUnauthorized = false;
  lastAuthErrorCode = null;
  notifyAuthMeListeners(null);
}

/** Força uma nova leitura (ex.: logo após trocar de contexto). */
export function refreshAuthMe(): Promise<AuthMePayload | null> {
  clearAuthMeCache();
  return fetchAuthMe();
}

export function isAuthMeUnauthorized(): boolean {
  return lastUnauthorized;
}

export function getAuthMeErrorCode(): string | null {
  return lastAuthErrorCode;
}
