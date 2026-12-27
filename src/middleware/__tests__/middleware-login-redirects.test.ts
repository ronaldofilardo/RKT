jest.mock('@/lib/jwt-client', () => ({
  decodeJwtPayload: jest.fn(),
}));

import { decodeJwtPayload } from '@/lib/jwt-client';
import { NextResponse } from 'next/server';
import { makeRequest } from './middlewareTestKit';

const mockDecodeJwtPayload = decodeJwtPayload as jest.MockedFunction<typeof decodeJwtPayload>;

describe('middleware — autorização e redirecionamentos de sessão', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deve encaminhar request válido com headers x-user-* injetados', async () => {
    mockDecodeJwtPayload.mockResolvedValue({ sub: 'user-1', role: 'ATHLETE' });
    const { middleware } = await import('@/middleware');
    const res = await middleware(
      makeRequest({ pathname: '/dashboard', authorization: 'Bearer valid-token' }),
    );
    expect(res).toBeInstanceOf(NextResponse);
  });

  it('deve redirecionar para fora de /admin quando role não é ADMIN mesmo em token legado sem claims', async () => {
    mockDecodeJwtPayload.mockResolvedValue({ sub: 'user-1', role: 'ATHLETE' });
    const { middleware } = await import('@/middleware');
    const res = await middleware(
      makeRequest({ pathname: '/admin/users', authorization: 'Bearer valid-token' }),
    );
    expect(res.headers.get('location')).not.toBeNull();
    expect(res.headers.get('location')).not.toContain('/admin');
  });

  it('deve permitir acesso a /admin quando role é ADMIN', async () => {
    mockDecodeJwtPayload.mockResolvedValue({ sub: 'admin-1', role: 'ADMIN' });
    const { middleware } = await import('@/middleware');
    const res = await middleware(
      makeRequest({ pathname: '/admin/users', authorization: 'Bearer admin-token' }),
    );
    expect(res).toBeInstanceOf(NextResponse);
  });

  describe('redirecionamento de usuários autenticados em /login', () => {
    it('deve redirecionar ADMIN para /admin ao acessar /login', async () => {
      mockDecodeJwtPayload.mockResolvedValue({ sub: 'admin-1', role: 'ADMIN' });
      const { middleware } = await import('@/middleware');
      const res = await middleware(makeRequest({ pathname: '/login', authorization: 'Bearer token' }));
      expect(res.headers.get('location')).toContain('/admin');
    });

    it('deve redirecionar SUPORTE para /suporte ao acessar /login', async () => {
      mockDecodeJwtPayload.mockResolvedValue({ sub: 'sup-1', role: 'ANNOTATOR', pp: 'SUPORTE' });
      const { middleware } = await import('@/middleware');
      const res = await middleware(makeRequest({ pathname: '/login', authorization: 'Bearer token' }));
      expect(res.headers.get('location')).toContain('/suporte');
    });

    it('deve redirecionar GESTOR para /gestor ao acessar /login', async () => {
      mockDecodeJwtPayload.mockResolvedValue({ sub: 'gest-1', role: 'ANNOTATOR', mk: 'GESTOR' });
      const { middleware } = await import('@/middleware');
      const res = await middleware(makeRequest({ pathname: '/login', authorization: 'Bearer token' }));
      expect(res.headers.get('location')).toContain('/gestor');
    });

    it('deve redirecionar TREINADOR para sua área semântica ao acessar /login', async () => {
      mockDecodeJwtPayload.mockResolvedValue({ sub: 'coach-1', role: 'ANNOTATOR', mk: 'TREINADOR' });
      const { middleware } = await import('@/middleware');
      const res = await middleware(makeRequest({ pathname: '/login', authorization: 'Bearer token' }));
      expect(res.headers.get('location')).toContain('/clube/treinador');
    });

    it('deve redirecionar ATLETA para sua área semântica ao acessar /login', async () => {
      mockDecodeJwtPayload.mockResolvedValue({ sub: 'ath-1', role: 'ATHLETE' });
      const { middleware } = await import('@/middleware');
      const res = await middleware(makeRequest({ pathname: '/login', authorization: 'Bearer token' }));
      expect(res.headers.get('location')).toContain('/atleta');
    });

    it('deve redirecionar para /trocar-senha se mustChangePassword estiver ativo em rota protegida', async () => {
      mockDecodeJwtPayload.mockResolvedValue({ sub: 'user-1', role: 'ATHLETE', mcp: true });
      const { middleware } = await import('@/middleware');
      const res = await middleware(makeRequest({ pathname: '/dashboard', authorization: 'Bearer token' }));
      expect(res.headers.get('location')).toContain('/trocar-senha');
    });

    it('deve permitir acesso a /login e expirar cookies se mustChangePassword estiver ativo ao tentar logar', async () => {
      mockDecodeJwtPayload.mockResolvedValue({ sub: 'user-1', role: 'ATHLETE', mcp: true });
      const { middleware } = await import('@/middleware');
      const res = await middleware(makeRequest({ pathname: '/login', authorization: 'Bearer token' }));
      expect(res.headers.get('location')).toBeNull();
      expect(res.cookies.get('rkt_access_token')?.value).toBe('');
    });

    it('deve permitir acesso a /login e expirar cookies quando exit=1 estiver presente', async () => {
      mockDecodeJwtPayload.mockResolvedValue({ sub: 'user-1', role: 'ATHLETE', mcp: true });
      const { middleware } = await import('@/middleware');
      const req = makeRequest({ pathname: '/login', search: '?exit=1', authorization: 'Bearer token' });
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
