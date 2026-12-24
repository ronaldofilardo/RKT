import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { decodeJwtPayload } from '@/lib/jwt-client';
import { getAuthToken } from './middleware-csrf.logic';
import { homeForArea } from '@/core/access/areas';
import { isAreaUrlsEnabled } from '@/lib/feature-flags';
import { resolveUserActiveArea, handleAreaRewriteOrRedirect } from './middleware-area.logic';
import {
  applyDecodedAuthHeaders,
  buildClearedLoginResponse,
  resolveAreaGuardRedirect,
  shouldClearCookiesOnLogin,
} from './middleware-auth-guards.logic';

/** Sem token válido: /login segue, /api/ responde 401 e o resto redireciona para /login?next=. */
function rejectUnauthenticated(request: NextRequest, requestHeaders: Headers, message: string): NextResponse {
  const { pathname } = request.nextUrl;
  if (pathname === '/login') return NextResponse.next({ request: { headers: requestHeaders } });
  if (pathname.startsWith('/api/')) return NextResponse.json({ error: 'UNAUTHORIZED', message }, { status: 401 });
  const target = `${pathname}${request.nextUrl.search}`;
  return NextResponse.redirect(new URL(`/login?next=${encodeURIComponent(target)}`, request.url));
}

export async function handleAuthenticated(
  request: NextRequest,
  requestHeaders: Headers,
): Promise<NextResponse> {
  const { pathname } = request.nextUrl;
  const token = getAuthToken(request);
  if (!token) return rejectUnauthenticated(request, requestHeaders, 'Token de acesso requerido');

  const decoded = await decodeJwtPayload(token);
  if (!decoded) return rejectUnauthenticated(request, requestHeaders, 'Token inválido ou expirado');

  applyDecodedAuthHeaders(requestHeaders, decoded);
  if (shouldClearCookiesOnLogin(request, decoded)) {
    return buildClearedLoginResponse(requestHeaders);
  }
  if (decoded.mcp === true && pathname !== '/trocar-senha' && !pathname.startsWith('/api/')) {
    return NextResponse.redirect(new URL('/trocar-senha', request.url));
  }

  const activeArea = resolveUserActiveArea(decoded);
  if (pathname === '/login') {
    return NextResponse.redirect(new URL(homeForArea(activeArea), request.url));
  }
  if (!pathname.startsWith('/api/') && isAreaUrlsEnabled()) {
    const areaResponse = handleAreaRewriteOrRedirect(request, decoded, requestHeaders);
    if (areaResponse) return areaResponse;
  }

  const guardRedirect = resolveAreaGuardRedirect(request, activeArea);
  if (guardRedirect) return guardRedirect;

  return NextResponse.next({ request: { headers: requestHeaders } });
}
