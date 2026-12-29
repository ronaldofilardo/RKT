import { NextRequest } from 'next/server';
import { buildSessionUnauthorizedResponse, clearAuthCookies } from '@/lib/auth-cookies.logic';
import { checkSessionStatus } from '@/lib/session-version.logic';
import { ERROR_CODES_PT } from '@/lib/error-messages.constants';
import { NextResponse } from 'next/server';

jest.mock('@/lib/session-version.logic', () => ({
  checkSessionStatus: jest.fn(),
}));

const mockCheckStatus = checkSessionStatus as jest.Mock;

describe('auth-cookies.logic', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('clearAuthCookies zera rkt_access_token, access_token e user_role', () => {
    const res = clearAuthCookies(NextResponse.json({ ok: false }, { status: 401 }));
    expect(res.cookies.get('rkt_access_token')?.value).toBe('');
    expect(res.cookies.get('access_token')?.value).toBe('');
    expect(res.cookies.get('user_role')?.value).toBe('');
  });

  it('retorna 401 com code SESSION_REVOKED e limpa cookies quando sv está revogado', async () => {
    mockCheckStatus.mockResolvedValue('REVOKED');
    const req = new NextRequest('http://localhost:3000/api/auth/me', {
      headers: { 'x-user-id': 'u-1', 'x-user-sv': '1' },
    });

    const res = await buildSessionUnauthorizedResponse(req, 'UNAUTHORIZED', 'Token de acesso requerido');
    const body = await res.json();

    expect(res.status).toBe(401);
    expect(body).toEqual({
      error: 'UNAUTHORIZED',
      code: 'SESSION_REVOKED',
      message: ERROR_CODES_PT.SESSION_REVOKED,
    });
    expect(res.cookies.get('rkt_access_token')?.value).toBe('');
  });

  it('preserva payload legado sem code quando não há token na requisição', async () => {
    const req = new NextRequest('http://localhost:3000/api/auth/me');

    const res = await buildSessionUnauthorizedResponse(req, 'UNAUTHORIZED', 'Token de acesso requerido');
    const body = await res.json();

    expect(res.status).toBe(401);
    expect(body).toEqual({ error: 'UNAUTHORIZED', message: 'Token de acesso requerido' });
    expect(mockCheckStatus).not.toHaveBeenCalled();
  });
});
