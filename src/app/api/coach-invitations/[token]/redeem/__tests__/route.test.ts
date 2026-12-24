const mockGetUser = jest.fn();
const mockRedeem = jest.fn();
const mockReportApiError = jest.fn();

jest.mock('@/lib/auth-credentials.logic', () => ({
  getAccessUserFromRequest: (...args: unknown[]) => mockGetUser(...args),
}));
jest.mock('@/services/coach-invitation-redeem.logic', () => ({
  redeemCoachInvitation: (...args: unknown[]) => mockRedeem(...args),
}));
jest.mock('@/lib/api.logic', () => ({
  reportApiError: (...args: unknown[]) => mockReportApiError(...args),
}));

import { NextRequest, NextResponse } from 'next/server';
import { POST } from '../route';

function callPost(token: string) {
  return POST(new NextRequest(`http://localhost/api/coach-invitations/${token}/redeem`, { method: 'POST' }), {
    params: Promise.resolve({ token }),
  });
}

describe('POST /api/coach-invitations/[token]/redeem', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetUser.mockResolvedValue({ id: 'coach-1', role: 'TREINADOR' });
    mockReportApiError.mockReturnValue(NextResponse.json({ error: 'INTERNAL' }, { status: 500 }));
  });

  it('retorna 401 sem autenticação', async () => {
    mockGetUser.mockResolvedValueOnce(null);
    const res = await callPost('valid-length-token-123');
    expect(res.status).toBe(401);
  });

  it('retorna 400 para token curto', async () => {
    const res = await callPost('short');
    expect(res.status).toBe(400);
  });

  it('propaga erro e status quando redeemCoachInvitation falha', async () => {
    mockRedeem.mockResolvedValueOnce({ ok: false, error: 'INVITE_EXPIRED', status: 410 });
    const res = await callPost('valid-length-token-123');
    expect(res.status).toBe(410);
  });

  it('retorna 200 com linkId e playerId quando resgatado', async () => {
    mockRedeem.mockResolvedValueOnce({ ok: true, linkId: 'l-1', playerId: 'p-1', status: 'ACTIVE' });
    const res = await callPost('valid-length-token-123');
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body).toEqual({ ok: true, linkId: 'l-1', playerId: 'p-1', status: 'ACTIVE' });
  });

  it('delega erro inesperado para reportApiError (500)', async () => {
    mockRedeem.mockRejectedValueOnce(new Error('boom'));
    const res = await callPost('valid-length-token-123');
    expect(res.status).toBe(500);
    expect(mockReportApiError).toHaveBeenCalled();
  });
});
