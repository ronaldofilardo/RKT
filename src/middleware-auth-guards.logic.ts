import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { homeForArea, type AreaCode } from '@/core/access/areas';
import { resolveUserActiveArea } from './middleware-area.logic';

type DecodedPayload = {
  sub: string;
  role: string;
  sv?: number;
  mcp?: boolean;
  ct?: string | null;
  cx?: string | null;
  ax?: string | null;
};

export function applyDecodedAuthHeaders(headers: Headers, decoded: DecodedPayload): void {
  headers.set('x-user-id', decoded.sub);
  headers.set('x-user-role', decoded.role);
  if (decoded.sv !== undefined) headers.set('x-user-sv', String(decoded.sv));
  if (decoded.mcp !== undefined) headers.set('x-user-mcp', String(decoded.mcp));
  const resolvedContextId = decoded.ct ?? decoded.cx ?? (decoded.ax === 'TREINADOR_AVULSO' ? 'PARTICULAR' : undefined);
  if (resolvedContextId) headers.set('x-user-context', resolvedContextId);
  if (decoded.ct) headers.set('x-active-ct', decoded.ct);
  const resolvedActiveArea = decoded.ax ?? resolveUserActiveArea(decoded as any);
  if (resolvedActiveArea) headers.set('x-active-area', resolvedActiveArea);
}

export function shouldClearCookiesOnLogin(request: NextRequest, decoded: DecodedPayload): boolean {
  return request.nextUrl.pathname === '/login' && (decoded.mcp === true || request.nextUrl?.searchParams?.get?.('exit') === '1');
}

export function buildClearedLoginResponse(requestHeaders: Headers): NextResponse {
  const res = NextResponse.next({ request: { headers: requestHeaders } });
  const cOpts = { path: '/', maxAge: 0, sameSite: 'lax' as const, secure: process.env.NODE_ENV === 'production' };
  res.cookies.set('rkt_access_token', '', { ...cOpts, httpOnly: true });
  res.cookies.set('access_token', '', cOpts);
  res.cookies.set('user_role', '', cOpts);
  return res;
}

const AREA_GUARDS: Array<{ prefix: string; exact?: boolean; blocked: (area: AreaCode) => boolean }> = [
  { prefix: '/admin', blocked: (a) => a !== 'ADMIN' },
  { prefix: '/suporte', blocked: (a) => a !== 'SUPORTE' && a !== 'ADMIN' },
  { prefix: '/gestor', blocked: (a) => a !== 'GESTOR' && a !== 'SUPORTE' && a !== 'ADMIN' },
  { prefix: '/dados-pessoais', exact: true, blocked: (a) => a === 'ADMIN' || a === 'SUPORTE' },
];

export function resolveAreaGuardRedirect(request: NextRequest, activeArea: AreaCode): NextResponse | null {
  const { pathname } = request.nextUrl;
  const hit = AREA_GUARDS.find((g) => (g.exact ? pathname === g.prefix : pathname.startsWith(g.prefix)));
  if (!hit || !hit.blocked(activeArea)) return null;
  return NextResponse.redirect(new URL(homeForArea(activeArea), request.url));
}
