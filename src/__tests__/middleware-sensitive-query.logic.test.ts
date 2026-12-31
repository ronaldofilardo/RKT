import type { NextRequest } from 'next/server';
import { stripSensitiveQueryRedirect } from '../middleware-sensitive-query.logic';

function makeMockRequest(url: string, withSearchParams = true): NextRequest {
  const parsed = new URL(url);
  return {
    url,
    nextUrl: withSearchParams
      ? { pathname: parsed.pathname, search: parsed.search, searchParams: parsed.searchParams }
      : { pathname: parsed.pathname },
  } as unknown as NextRequest;
}

describe('middleware-sensitive-query.logic (CWE-598)', () => {
  it('redireciona com 303 removendo password e identifier quando senha vem na query string', () => {
    const req = makeMockRequest('http://localhost:3000/login?identifier=resp%40gmail.com&password=5978rdF*&reason=x');
    const res = stripSensitiveQueryRedirect(req);

    expect(res).not.toBeNull();
    expect(res?.status).toBe(303);
    expect(res?.headers.get('location')).toBe('http://localhost:3000/login?reason=x');
    expect(res?.headers.get('cache-control')).toBe('no-store');
    expect(res?.headers.get('referrer-policy')).toBe('no-referrer');
  });

  it('não interfere em /trocar-senha?token=abc nem em /login?reason=session_revoked', () => {
    expect(stripSensitiveQueryRedirect(makeMockRequest('http://localhost:3000/trocar-senha?token=abc123'))).toBeNull();
    expect(stripSensitiveQueryRedirect(makeMockRequest('http://localhost:3000/login?reason=session_revoked'))).toBeNull();
  });

  it('retorna null com segurança quando nextUrl não expõe searchParams', () => {
    expect(stripSensitiveQueryRedirect(makeMockRequest('http://localhost:3000/matches/locate', false))).toBeNull();
  });
});
