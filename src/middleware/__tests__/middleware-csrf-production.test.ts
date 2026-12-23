import { NextRequest } from 'next/server';
import { enforceOriginCheck } from '../../middleware-csrf.logic';

const ORIGINAL_ENV = process.env;

function makePostLogin(origin: string, host: string): NextRequest {
  return new NextRequest(`https://${host}/api/auth/login`, {
    method: 'POST',
    headers: { origin, host },
  });
}

describe('enforceOriginCheck em produção (Vercel)', () => {
  beforeEach(() => {
    process.env = { ...ORIGINAL_ENV, NODE_ENV: 'production' };
    delete process.env.NEXT_PUBLIC_APP_URL;
    delete process.env.VERCEL_URL;
    delete process.env.VERCEL_PROJECT_PRODUCTION_URL;
    delete process.env.VERCEL_BRANCH_URL;
    delete process.env.ALLOWED_ORIGINS;
  });

  afterAll(() => {
    process.env = ORIGINAL_ENV;
  });

  it('permite origem igual a VERCEL_PROJECT_PRODUCTION_URL mesmo com VERCEL_URL diferente', () => {
    process.env.VERCEL_URL = 'rkt-hash123.vercel.app';
    process.env.VERCEL_PROJECT_PRODUCTION_URL = 'rkt.vercel.app';

    const res = enforceOriginCheck(makePostLogin('https://rkt.vercel.app', 'rkt.vercel.app'));
    expect(res).toBeNull();
  });

  it('permite variante www de NEXT_PUBLIC_APP_URL', () => {
    process.env.NEXT_PUBLIC_APP_URL = 'https://meurkt.com.br';

    const res = enforceOriginCheck(makePostLogin('https://www.meurkt.com.br', 'www.meurkt.com.br'));
    expect(res).toBeNull();
  });

  it('bloqueia origem externa com 403 CSRF_VIOLATION', () => {
    process.env.VERCEL_URL = 'rkt-hash123.vercel.app';
    process.env.VERCEL_PROJECT_PRODUCTION_URL = 'rkt.vercel.app';

    const res = enforceOriginCheck(makePostLogin('https://evil.com', 'rkt.vercel.app'));
    expect(res?.status).toBe(403);
  });
});
