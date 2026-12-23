import type { SessionContextOption } from '@/app/api/auth/login/login-contexts.logic';
import type { AthleteEmancipationState } from '@/core/access/athlete-emancipation.logic';
import type { BillingAccountState } from '@/types/billing';

/**
 * Deduplica chamadas concorrentes a `/api/auth/me`.
 * Vários componentes montam juntos (chrome, hooks de página) e disparam a mesma
 * requisição; compartilhar a promise em andamento evita uma ida extra ao banco.
 */
export interface AuthMePayload {
  user?: {
    id?: string;
    name: string;
    role: string;
    cpf?: string | null;
    mustChangePassword: boolean;
    onboardedAt?: string | null;
  };
  athlete?: { playerId: string; ctIds: string[]; isMinor: boolean } | null;
  athletePlayerId?: string;
  canOperate?: boolean;
  isGuardian?: boolean;
  availableAreas?: Array<{ code: string; label: string; home: string; prefix?: string }>;
  memberships?: Array<{ kind: string; ctId: string | null; status: string; ct?: { name: string } | null }>;
  activeContextId?: string | null;
  activeArea?: string | null;
  ctStatus?: 'ACTIVE' | 'SUSPENDED' | null;
  ctClosureStatus?: 'NONE' | 'PENDING' | 'APPROVED' | 'REJECTED' | null;
  followedPlayerIds?: string[];
  availableContexts?: SessionContextOption[];
  billing?: BillingAccountState | null;
  emancipationStatus?: AthleteEmancipationState | null;
  personalDataReadOnlyReason?: 'MINOR' | 'CLUB_ONLY' | null;
}

let inFlight: Promise<AuthMePayload | null> | null = null;
let cached: AuthMePayload | null = null;
let cachedAt = 0;
let lastUnauthorized = false;
const CACHE_TTL_MS = 30_000;

export function fetchAuthMe(): Promise<AuthMePayload | null> {
  if (cached && Date.now() - cachedAt < CACHE_TTL_MS) {
    return Promise.resolve(cached);
  }
  if (inFlight) return inFlight;
  const request = fetch('/api/auth/me', { cache: 'no-store' })
    .then((res) => {
      lastUnauthorized = res.status === 401;
      return res.ok ? res.json() : null;
    })
    .then((data) => {
      if (data) {
        cached = data;
        cachedAt = Date.now();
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
}

/** Força uma nova leitura (ex.: logo após trocar de contexto). */
export function refreshAuthMe(): Promise<AuthMePayload | null> {
  clearAuthMeCache();
  return fetchAuthMe();
}

export function isAuthMeUnauthorized(): boolean {
  return lastUnauthorized;
}
