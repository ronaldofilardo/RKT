/**
 * Auth client-side storage helpers.
 * Mantém cookie + sessionStorage sincronizados entre middleware e hooks.
 */

import { clearAuthMeCache } from './auth-me-client';
import { purgeOfflineCaches } from './offline-storage-purge';

const USER_ROLE_KEY = 'user_role';
const USER_ID_KEY = 'user_id';
const USER_NAME_KEY = 'user_name';
const REDIRECTING_KEY = '__rkt_redirecting_to_login__';

export function writeToSessionOnly(data: {
  userId: string;
  userRole: string;
  userName?: string;
  accessToken?: string;
}): void {
  if (typeof window === 'undefined') return;
  sessionStorage.setItem(USER_ID_KEY, data.userId);
  sessionStorage.setItem(USER_ROLE_KEY, data.userRole);
  if (data.userName) sessionStorage.setItem(USER_NAME_KEY, data.userName);
  // SB-04: Token JWT não é gravado em sessionStorage; mantido exclusivamente em cookie HttpOnly.
  sessionStorage.removeItem('access_token');
  clearRedirectingFlag();
}

export function ensureAuthCookie(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(sessionStorage.getItem(USER_ROLE_KEY));
}

export function readAuthState(): {
  userId: string | null;
  userRole: string | null;
  userName: string | null;
} {
  if (typeof window === 'undefined') {
    return { userId: null, userRole: null, userName: null };
  }
  return {
    userId: sessionStorage.getItem(USER_ID_KEY),
    userRole: sessionStorage.getItem(USER_ROLE_KEY),
    userName: sessionStorage.getItem(USER_NAME_KEY),
  };
}

export function clearAuthState(): void {
  clearAuthMeCache();
  if (typeof window === 'undefined') return;
  sessionStorage.removeItem('access_token');
  sessionStorage.removeItem(USER_ID_KEY);
  sessionStorage.removeItem(USER_ROLE_KEY);
  sessionStorage.removeItem(USER_NAME_KEY);
  document.cookie = 'access_token=; path=/; max-age=0; SameSite=Lax';
  document.cookie = 'rkt_access_token=; path=/; max-age=0; SameSite=Lax';
  document.cookie = 'user_role=; path=/; max-age=0; SameSite=Lax';
  void purgeOfflineCaches();
}

export function redirectToLogin(_router?: unknown, query?: string): void {
  if (typeof window === 'undefined') return;
  if (window.location.pathname === '/login') return;
  if (sessionStorage.getItem(REDIRECTING_KEY) === '1') return;
  sessionStorage.setItem(REDIRECTING_KEY, '1');
  const path = query ? `/login?${query}` : '/login';
  window.location.replace(path);
}

export function clearRedirectingFlag(): void {
  if (typeof window === 'undefined') return;
  sessionStorage.removeItem(REDIRECTING_KEY);
}
