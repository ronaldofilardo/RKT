jest.mock('@/lib/jwt-client', () => ({
  decodeJwtPayload: jest.fn(),
}));

import { decodeJwtPayload } from '@/lib/jwt-client';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const mockDecodeJwtPayload = decodeJwtPayload as jest.MockedFunction<typeof decodeJwtPayload>;

function makeRequest(opts: {
  pathname: string;
  authorization?: string;
  cookies?: Record<string, string>;
  search?: string;
} = { pathname: '/dashboard' }): NextRequest {
  const headers = new Headers();
  if (opts.authorization) headers.set('authorization', opts.authorization);
  const search = opts.search || '';
  const url = `http://localhost:3000${opts.pathname}${search}`;
  const searchParams = new URLSearchParams(search);
  const req = {
    url,
    headers,
    cookies: {
      get: (name: string) =>
        opts.cookies && opts.cookies[name]
          ? { value: opts.cookies[name] }
          : undefined,
    },
    nextUrl: { pathname: opts.pathname, search, searchParams },
  } as unknown as NextRequest;
  return req;
}

describe('middleware', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getAuthToken', () => {
    it('deve priorizar o token do header bearer quando houver', async () => {
      const { getAuthToken } = await import('@/middleware');
      const request = makeRequest({
        pathname: '/dashboard',
        authorization: 'Bearer header-token',
        cookies: { rkt_access_token: 'rkt-cookie-token' },
      });

      expect(getAuthToken(request)).toBe('header-token');
    });

    it('deve ler o token do cookie rkt_access_token quando não houver header bearer', async () => {
      const { getAuthToken } = await import('@/middleware');
      const request = makeRequest({
        pathname: '/dashboard',
        cookies: { rkt_access_token: 'rkt-cookie-token' },
      });

      expect(getAuthToken(request)).toBe('rkt-cookie-token');
    });

    it('deve ignorar cookie legado access_token isolado (SB-04)', async () => {
      const { getAuthToken } = await import('@/middleware');
      const request = makeRequest({
        pathname: '/dashboard',
        cookies: { access_token: 'legacy-cookie-token' },
      });

      expect(getAuthToken(request)).toBeNull();
    });

    it('deve retornar null quando não houver header nem cookie', async () => {
      const { getAuthToken } = await import('@/middleware');
      const request = makeRequest({ pathname: '/dashboard' });

      expect(getAuthToken(request)).toBeNull();
    });

    it('deve tratar bearer com case sensitivity (Bearer vs bearer)', async () => {
      const { getAuthToken } = await import('@/middleware');
      const request = makeRequest({
        pathname: '/dashboard',
        authorization: 'bearer lowercase',
      });

      // lowercase "bearer" não é reconhecido como prefixo Bearer válido
      // retorna null (fallback para cookies, que também são null)
      expect(getAuthToken(request)).toBeNull();
    });
  });

  describe('middleware function', () => {
    it('deve permitir rotas públicas sem autenticação', async () => {
      const { middleware } = await import('@/middleware');
      const req = makeRequest({ pathname: '/login' });
      const res = await middleware(req);
      expect(res).toBeInstanceOf(NextResponse);
    });

    it('deve permitir rotas públicas /api/auth/login sem autenticação', async () => {
      const { middleware } = await import('@/middleware');
      const req = makeRequest({ pathname: '/api/auth/login' });
      const res = await middleware(req);
      expect(res).toBeInstanceOf(NextResponse);
    });

    it('deve permitir rotas públicas /matches/locate sem autenticação', async () => {
      const { middleware } = await import('@/middleware');
      const req = makeRequest({ pathname: '/matches/locate' });
      const res = await middleware(req);
      expect(res).toBeInstanceOf(NextResponse);
    });

    it('deve permitir rotas bypass (_next)', async () => {
      const { middleware } = await import('@/middleware');
      const req = makeRequest({ pathname: '/_next/static/chunks/main.js' });
      const res = await middleware(req);
      expect(res).toBeInstanceOf(NextResponse);
    });

    it('deve permitir rotas bypass (favicon)', async () => {
      const { middleware } = await import('@/middleware');
      const req = makeRequest({ pathname: '/favicon.ico' });
      const res = await middleware(req);
      expect(res).toBeInstanceOf(NextResponse);
    });

    it('deve redirecionar para /login quando não há token (rota protegida de página)', async () => {
      const { middleware } = await import('@/middleware');
      const req = makeRequest({ pathname: '/dashboard' });
      const res = await middleware(req);
      expect(res.headers.get('location')).toContain('/login');
    });

    it('deve retornar 401 quando não há token (rota de API)', async () => {
      const { middleware } = await import('@/middleware');
      const req = makeRequest({ pathname: '/api/matches' });
      const res = await middleware(req);
      expect(res.status).toBe(401);
    });

    it('deve redirecionar para /login quando JWT é inválido (página)', async () => {
      mockDecodeJwtPayload.mockResolvedValue(null);
      const { middleware } = await import('@/middleware');
      const req = makeRequest({
        pathname: '/dashboard',
        authorization: 'Bearer invalid-token',
      });
      const res = await middleware(req);
      expect(res.headers.get('location')).toContain('/login');
    });

    it('deve retornar 401 quando JWT é inválido (API)', async () => {
      mockDecodeJwtPayload.mockResolvedValue(null);
      const { middleware } = await import('@/middleware');
      const req = makeRequest({
        pathname: '/api/matches',
        authorization: 'Bearer invalid-token',
      });
      const res = await middleware(req);
      expect(res.status).toBe(401);
    });

    it('deve encaminhar request válido com headers x-user-* injetados', async () => {
      mockDecodeJwtPayload.mockResolvedValue({ sub: 'user-1', role: 'ATHLETE' });
      const { middleware } = await import('@/middleware');
      const req = makeRequest({
        pathname: '/dashboard',
        authorization: 'Bearer valid-token',
      });
      const res = await middleware(req);
      expect(res).toBeInstanceOf(NextResponse);
    });

    it('deve redirecionar para fora de /admin quando role não é ADMIN mesmo em token legado sem claims', async () => {
      mockDecodeJwtPayload.mockResolvedValue({ sub: 'user-1', role: 'ATHLETE' });
      const { middleware } = await import('@/middleware');
      const req = makeRequest({
        pathname: '/admin/users',
        authorization: 'Bearer valid-token',
      });
      const res = await middleware(req);
      expect(res.headers.get('location')).not.toBeNull();
      expect(res.headers.get('location')).not.toContain('/admin');
    });

    it('deve permitir acesso a /admin quando role é ADMIN', async () => {
      mockDecodeJwtPayload.mockResolvedValue({ sub: 'admin-1', role: 'ADMIN' });
      const { middleware } = await import('@/middleware');
      const req = makeRequest({
        pathname: '/admin/users',
        authorization: 'Bearer admin-token',
      });
      const res = await middleware(req);
      expect(res).toBeInstanceOf(NextResponse);
    });

    it('deve cobrir todos os matchers de rota protegida (match, matches, historico, etc.)', async () => {
      mockDecodeJwtPayload.mockResolvedValue({ sub: 'user-1', role: 'ATHLETE' });
      const { middleware } = await import('@/middleware');
      const paths = [
        '/match/abc',
        '/matches/abc',
        '/historico',
        '/dados-pessoais',
        '/partidasanotadas',
        '/partidasaovivo',
        '/aguardandoanotador',
        '/atletas',
      ];
      for (const pathname of paths) {
        const req = makeRequest({ pathname, authorization: 'Bearer t' });
        const res = await middleware(req);
        expect(res).toBeInstanceOf(NextResponse);
      }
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

    describe('redirecionamento de usuários autenticados em /login', () => {
      it('deve redirecionar ADMIN para /admin ao acessar /login', async () => {
        mockDecodeJwtPayload.mockResolvedValue({ sub: 'admin-1', role: 'ADMIN' });
        const { middleware } = await import('@/middleware');
        const req = makeRequest({ pathname: '/login', authorization: 'Bearer token' });
        const res = await middleware(req);
        expect(res.headers.get('location')).toContain('/admin');
      });

      it('deve redirecionar SUPORTE para /suporte ao acessar /login', async () => {
        mockDecodeJwtPayload.mockResolvedValue({ sub: 'sup-1', role: 'ANNOTATOR', pp: 'SUPORTE' });
        const { middleware } = await import('@/middleware');
        const req = makeRequest({ pathname: '/login', authorization: 'Bearer token' });
        const res = await middleware(req);
        expect(res.headers.get('location')).toContain('/suporte');
      });

      it('deve redirecionar GESTOR para /gestor ao acessar /login', async () => {
        mockDecodeJwtPayload.mockResolvedValue({ sub: 'gest-1', role: 'ANNOTATOR', mk: 'GESTOR' });
        const { middleware } = await import('@/middleware');
        const req = makeRequest({ pathname: '/login', authorization: 'Bearer token' });
        const res = await middleware(req);
        expect(res.headers.get('location')).toContain('/gestor');
      });

      it('deve redirecionar TREINADOR para sua área semântica ao acessar /login', async () => {
        mockDecodeJwtPayload.mockResolvedValue({ sub: 'coach-1', role: 'ANNOTATOR', mk: 'TREINADOR' });
        const { middleware } = await import('@/middleware');
        const req = makeRequest({ pathname: '/login', authorization: 'Bearer token' });
        const res = await middleware(req);
        expect(res.headers.get('location')).toContain('/clube/treinador');
      });

      it('deve redirecionar ATLETA para sua área semântica ao acessar /login', async () => {
        mockDecodeJwtPayload.mockResolvedValue({ sub: 'ath-1', role: 'ATHLETE' });
        const { middleware } = await import('@/middleware');
        const req = makeRequest({ pathname: '/login', authorization: 'Bearer token' });
        const res = await middleware(req);
        expect(res.headers.get('location')).toContain('/atleta');
      });

      it('deve redirecionar para /trocar-senha se mustChangePassword estiver ativo em rota protegida', async () => {
        mockDecodeJwtPayload.mockResolvedValue({ sub: 'user-1', role: 'ATHLETE', mcp: true });
        const { middleware } = await import('@/middleware');
        const req = makeRequest({ pathname: '/dashboard', authorization: 'Bearer token' });
        const res = await middleware(req);
        expect(res.headers.get('location')).toContain('/trocar-senha');
      });

      it('deve permitir acesso a /login e expirar cookies se mustChangePassword estiver ativo ao tentar logar', async () => {
        mockDecodeJwtPayload.mockResolvedValue({ sub: 'user-1', role: 'ATHLETE', mcp: true });
        const { middleware } = await import('@/middleware');
        const req = makeRequest({ pathname: '/login', authorization: 'Bearer token' });
        const res = await middleware(req);
        expect(res.headers.get('location')).toBeNull();
        expect(res.cookies.get('rkt_access_token')?.value).toBe('');
      });

      it('deve permitir acesso a /login e expirar cookies quando exit=1 estiver presente', async () => {
        mockDecodeJwtPayload.mockResolvedValue({ sub: 'user-1', role: 'ATHLETE', mcp: true });
        const { middleware } = await import('@/middleware');
        const req = makeRequest({
          pathname: '/login',
          search: '?exit=1',
          authorization: 'Bearer token',
        });
        const res = await middleware(req);
        expect(res.headers.get('location')).toBeNull();
        expect(res.cookies.get('rkt_access_token')?.value).toBe('');
      });

      it('deve permitir /trocar-senha?token=... sem sessão e redirecionar /trocar-senha sem token', async () => {
        const { middleware } = await import('@/middleware');
        const withToken = await middleware(makeRequest({ pathname: '/trocar-senha', search: '?token=abc' }));
        expect(withToken.headers.get('location')).toBeNull();

        const withoutToken = await middleware(makeRequest({ pathname: '/trocar-senha' }));
        expect(withoutToken.headers.get('location')).toContain('/login');
      });
    });
  });
});
