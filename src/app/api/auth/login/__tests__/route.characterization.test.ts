import { NextRequest, NextResponse } from 'next/server';

const mockAuthenticateUser = jest.fn();
const mockRotateSession = jest.fn().mockResolvedValue(1);

jest.doMock('../authenticate', () => ({
  authenticateUser: mockAuthenticateUser,
}));
jest.doMock('../login-session-rotate.logic', () => ({
  rotateSessionForLogin: mockRotateSession,
}));

let POST: (req: NextRequest) => Promise<NextResponse>;

beforeEach(async () => {
  jest.resetModules();
  jest.clearAllMocks();
  mockAuthenticateUser.mockReset();
  mockRotateSession.mockReset();
  mockRotateSession.mockResolvedValue(1);

  jest.doMock('../authenticate', () => ({
    authenticateUser: mockAuthenticateUser,
  }));
  jest.doMock('../login-session-rotate.logic', () => ({
    rotateSessionForLogin: mockRotateSession,
  }));

  const mod = await import('@/app/api/auth/login/route');
  POST = mod.POST;
});

describe('CONTRACT: POST /api/auth/login — Snapshot do contrato atual (Fase 1 caracterização)', () => {
  it('retorna user e activeArea no body 200 sem expor accessToken no JSON (SB-04)', async () => {
    const user = {
      id: 'user-1',
      name: 'Anotador Teste',
      email: 'anotador@rkt.com',
      cpf: '11111111111',
      role: 'ANNOTATOR' as const,
      isActive: true,
    };

    mockAuthenticateUser.mockResolvedValueOnce(user);

    const req = new NextRequest('http://localhost:3000/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier: 'anotador@rkt.com', password: '12345678' }),
      headers: { 'Content-Type': 'application/json' },
    });

    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.accessToken).toBeUndefined();
    expect(res.cookies.get('rkt_access_token')?.value).toBeTruthy();
    expect(data.user).toMatchObject({
      id: 'user-1',
      name: 'Anotador Teste',
      email: 'anotador@rkt.com',
      cpf: '11111111111',
      role: 'ANNOTATOR',
    });
  });

  it('define exclusivamente o cookie seguro rkt_access_token (httpOnly) com maxAge 2h (SB-04)', async () => {
    const user = {
      id: 'user-1',
      name: 'Anotador Teste',
      email: 'anotador@rkt.com',
      cpf: '11111111111',
      role: 'ANNOTATOR' as const,
      isActive: true,
    };

    mockAuthenticateUser.mockResolvedValueOnce(user);

    const req = new NextRequest('http://localhost:3000/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier: 'anotador@rkt.com', password: '12345678' }),
      headers: { 'Content-Type': 'application/json' },
    });

    const res = await POST(req);
    const setCookie = res.headers.get('set-cookie');

    expect(res.cookies.get('rkt_access_token')?.value).toBeTruthy();
    expect(res.cookies.get('access_token')).toBeUndefined();
    expect(setCookie).toContain('Max-Age=7200');
    expect(setCookie).toContain('Path=/');
    expect(setCookie).toContain('SameSite=lax');
  });

  it('retorna 401 quando credenciais inválidas', async () => {
    mockAuthenticateUser.mockResolvedValueOnce(null);

    const req = new NextRequest('http://localhost:3000/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier: 'anotador@rkt.com', password: 'wrong' }),
      headers: { 'Content-Type': 'application/json' },
    });

    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(401);
    expect(data.error).toBe('UNAUTHORIZED');
  });

  it('retorna 400 para payload sem identifier/email', async () => {
    const req = new NextRequest('http://localhost:3000/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier: '', password: '123' }),
      headers: { 'Content-Type': 'application/json' },
    });

    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.data.error).toBe('VALIDATION_ERROR');
  });

  it('retorna 500 em erro interno', async () => {
    mockAuthenticateUser.mockRejectedValueOnce(new Error('DB Error'));

    const req = new NextRequest('http://localhost:3000/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier: 'anotador@rkt.com', password: '12345678' }),
      headers: { 'Content-Type': 'application/json' },
    });

    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(500);
    expect(data.data.error).toBe('INTERNAL_ERROR');
  });
});