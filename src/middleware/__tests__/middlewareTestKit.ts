import type { NextRequest } from 'next/server';

export function makeRequest(
  opts: {
    pathname: string;
    authorization?: string;
    cookies?: Record<string, string>;
  } = { pathname: '/dashboard' }
): NextRequest {
  const headers = new Headers();
  if (opts.authorization) {
    headers.set('authorization', opts.authorization);
  }
  const cookies = opts.cookies ?? {};
  return {
    url: `http://localhost:3000${opts.pathname}`,
    headers,
    cookies: {
      get: (name: string) => (name in cookies ? { value: cookies[name] } : undefined),
    },
    nextUrl: { pathname: opts.pathname },
  } as unknown as NextRequest;
}

export const PROTECTED_PATHS = [
  '/match/abc',
  '/matches/abc',
  '/historico',
  '/dados-pessoais',
  '/partidasanotadas',
  '/partidasaovivo',
  '/aguardandoanotador',
  '/atletas',
];
