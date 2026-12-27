import type { NextRequest } from 'next/server';

export function makeRequest(
  opts: {
    pathname: string;
    authorization?: string;
    cookies?: Record<string, string>;
    search?: string;
  } = { pathname: '/dashboard' },
): NextRequest {
  const headerEntries = Object.entries({ authorization: opts.authorization }).filter(
    (entry): entry is [string, string] => typeof entry[1] === 'string',
  );
  const headers = new Headers(headerEntries);
  const cookieMap = new Map(
    Object.entries(opts.cookies ?? {}).map(([key, value]) => [key, { value }]),
  );
  const search = opts.search ?? '';
  const url = `http://localhost:3000${opts.pathname}${search}`;
  const searchParams = new URLSearchParams(search);
  return {
    url,
    headers,
    cookies: { get: (name: string) => cookieMap.get(name) },
    nextUrl: { pathname: opts.pathname, search, searchParams },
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
