import { PUBLIC_ROUTES } from '@/middleware-public-routes.data';
import { getAuthMeErrorCode, isAuthMeUnauthorized } from '@/lib/auth-me-client';
import { clearAuthState, redirectToLogin } from '@/lib/auth-client-storage';

const PUBLIC_PAGE_ROUTES: readonly string[] = [
  ...PUBLIC_ROUTES.filter((route) => !route.startsWith('/api/')),
  '/help',
];

function hasResetTokenParam(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).has('token');
}

export function isPublicClientPath(pathname: string | null | undefined): boolean {
  if (!pathname || pathname === '/') return true;
  if (pathname === '/trocar-senha' && hasResetTokenParam()) return true;
  return PUBLIC_PAGE_ROUTES.some((route) => pathname === route || pathname.startsWith(`${route}/`));
}

export function redirectIfAuthMeUnauthorized(): void {
  if (!isAuthMeUnauthorized()) return;
  const code = getAuthMeErrorCode();
  clearAuthState();
  const query = code === 'SESSION_REVOKED' ? 'exit=1&reason=session_revoked' : 'exit=1';
  redirectToLogin(undefined, query);
}
