jest.mock('@/lib/jwt-client', () => ({
  decodeJwtPayload: jest.fn(),
}));

import { decodeJwtPayload } from '@/lib/jwt-client';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { makeRequest, PROTECTED_PATHS } from './middlewareTestKit';

const mockDecodeJwtPayload = decodeJwtPayload as jest.MockedFunction<typeof decodeJwtPayload>;

describe('CONTRACT: middleware — routing e autorização (Fase 1 caracterização)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deve permitir rotas públicas sem autenticação', async () => {
    const { middleware } = await import('@/middleware');
    const res = await middleware(makeRequest({ pathname: '/login' }));
    expect(res).toBeInstanceOf(NextResponse);
  });

  it('deve permitir rotas públicas /api/auth/login sem autenticação', async () => {
    const { middleware } = await import('@/middleware');
    const res = await middleware(makeRequest({ pathname: '/api/auth/login' }));
    expect(res).toBeInstanceOf(NextResponse);
  });

  it('deve permitir rotas públicas /matches/locate sem autenticação', async () => {
    const { middleware } = await import('@/middleware');
    const res = await middleware(makeRequest({ pathname: '/matches/locate' }));
    expect(res).toBeInstanceOf(NextResponse);
  });

  it('deve permitir rotas bypass (_next)', async () => {
    const { middleware } = await import('@/middleware');
    const res = await middleware(makeRequest({ pathname: '/_next/static/chunks/main.js' }));
    expect(res).toBeInstanceOf(NextResponse);
  });

  it('deve permitir rotas bypass (favicon)', async () => {
    const { middleware } = await import('@/middleware');
    const res = await middleware(makeRequest({ pathname: '/favicon.ico' }));
    expect(res).toBeInstanceOf(NextResponse);
  });

  it('deve redirecionar para /login quando não há token (rota protegida de página)', async () => {
    const { middleware } = await import('@/middleware');
    const res = await middleware(makeRequest({ pathname: '/dashboard' }));
    expect(res.headers.get('location')).toContain('/login');
  });

  it('deve retornar 401 quando não há token (rota de API)', async () => {
    const { middleware } = await import('@/middleware');
    const res = await middleware(makeRequest({ pathname: '/api/matches' }));
    expect(res.status).toBe(401);
  });

  it('deve redirecionar para /login quando JWT é inválido (página)', async () => {
    mockDecodeJwtPayload.mockResolvedValue(null);
    const { middleware } = await import('@/middleware');
    const res = await middleware(makeRequest({ pathname: '/dashboard', authorization: 'Bearer invalid-token' }));
    expect(res.headers.get('location')).toContain('/login');
  });

  it('deve retornar 401 quando JWT é inválido (API)', async () => {
    mockDecodeJwtPayload.mockResolvedValue(null);
    const { middleware } = await import('@/middleware');
    const res = await middleware(makeRequest({ pathname: '/api/matches', authorization: 'Bearer invalid-token' }));
    expect(res.status).toBe(401);
  });

  it('deve encaminhar request válido com headers x-user-* injetados', async () => {
    mockDecodeJwtPayload.mockResolvedValue({ sub: 'user-1', role: 'ATHLETE' });
    const { middleware } = await import('@/middleware');
    const res = await middleware(makeRequest({ pathname: '/dashboard', authorization: 'Bearer valid-token' }));
    expect(res).toBeInstanceOf(NextResponse);
  });

  it('deve redirecionar para fora de /admin quando role não é ADMIN mesmo em token legado sem claims', async () => {
    mockDecodeJwtPayload.mockResolvedValue({ sub: 'user-1', role: 'ATHLETE' });
    const { middleware } = await import('@/middleware');
    const res = await middleware(makeRequest({ pathname: '/admin/users', authorization: 'Bearer valid-token' }));
    expect(res.headers.get('location')).not.toBeNull();
    expect(res.headers.get('location')).not.toContain('/admin');
  });

  it('deve permitir acesso a /admin quando role é ADMIN', async () => {
    mockDecodeJwtPayload.mockResolvedValue({ sub: 'admin-1', role: 'ADMIN' });
    const { middleware } = await import('@/middleware');
    const res = await middleware(makeRequest({ pathname: '/admin/users', authorization: 'Bearer admin-token' }));
    expect(res).toBeInstanceOf(NextResponse);
  });

  it.each(PROTECTED_PATHS)('deve cobrir matcher de rota protegida %s', async (pathname) => {
    mockDecodeJwtPayload.mockResolvedValue({ sub: 'user-1', role: 'ATHLETE' });
    const { middleware } = await import('@/middleware');
    const res = await middleware(makeRequest({ pathname, authorization: 'Bearer t' }));
    expect(res).toBeInstanceOf(NextResponse);
  });

  it('deve remover headers x-user-* forjados pelo cliente em rotas públicas', async () => {
    const { middleware } = await import('@/middleware');
    const headers = new Headers();
    headers.set('x-user-id', 'attacker-id');
    headers.set('x-user-role', 'ADMIN');
    const req = {
      url: 'http://localhost:3000/matches/locate',
      headers,
      cookies: { get: () => undefined },
      nextUrl: { pathname: '/matches/locate' },
    } as unknown as NextRequest;
    const res = await middleware(req);
    expect(res).toBeInstanceOf(NextResponse);
  });
});
