import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { enforceOriginCheck } from './middleware-csrf.logic';
import { handleAuthenticated } from './middleware-auth.logic';
import { PUBLIC_ROUTES } from './middleware-public-routes.data';
import { stripSensitiveQueryRedirect } from './middleware-sensitive-query.logic';

const BYPASS_ROUTES = ['/_next/', '/favicon'];

export { getAuthToken } from './middleware-csrf.logic';

export async function middleware(request: NextRequest) {
  const sanitizedRedirect = stripSensitiveQueryRedirect(request);
  if (sanitizedRedirect) return sanitizedRedirect;

  const { pathname } = request.nextUrl;

  if (pathname === '/') {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.delete('x-user-id');
  requestHeaders.delete('x-user-role');
  requestHeaders.delete('x-user-sv');
  requestHeaders.delete('x-user-mcp');
  requestHeaders.delete('x-active-area');
  requestHeaders.delete('x-active-ct');
  requestHeaders.delete('x-user-context');

  const csrfViolation = enforceOriginCheck(request);
  if (csrfViolation) return csrfViolation;

  const isPublic =
    PUBLIC_ROUTES.some((route) => pathname === route || pathname.startsWith(`${route}/`))
    || (pathname === '/trocar-senha' && request.nextUrl.searchParams.has('token'));
  if (isPublic) {
    if (pathname === '/login') {
      return handleAuthenticated(request, requestHeaders);
    }
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  const isBypass = BYPASS_ROUTES.some((route) => pathname.startsWith(route));
  if (isBypass) return NextResponse.next();

  return handleAuthenticated(request, requestHeaders);
}

export const config = {
  matcher: [
    '/',
    '/login',
    '/forgot',
    '/signup',
    '/api/:path*',
    '/dashboard/:path*',
    '/painel/:path*',
    '/admin/:path*',
    '/match/:path*',
    '/matches/:path*',
    '/historico/:path*',
    '/relatorios/:path*',
    '/dados-pessoais/:path*',
    '/partidasanotadas/:path*',
    '/partidasaovivo/:path*',
    '/aguardandoanotador/:path*',
    '/atletas/:path*',
    '/partidas-publicas/:path*',
    '/trocar-senha/:path*',
    '/gestor/:path*',
    '/suporte/:path*',
    '/clube/:path*',
    '/treinador/:path*',
    '/atleta/:path*',
    '/anotador/:path*',
    '/responsavel/:path*',
    '/aguardando-responsavel/:path*',
    '/escolher-area',
    '/onboarding/:path*',
    '/help/:path*',
    '/encerramento-agendado/:path*',
    '/vinculo-encerrado/:path*',
  ],
};
