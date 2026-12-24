const mockInspect = jest.fn();
const mockReportApiError = jest.fn();

jest.mock('@/services/coach-invitation-redeem.logic', () => ({
  inspectCoachInvitation: (...args: unknown[]) => mockInspect(...args),
}));
jest.mock('@/lib/api.logic', () => ({
  reportApiError: (...args: unknown[]) => mockReportApiError(...args),
}));

import { NextRequest, NextResponse } from 'next/server';
import { GET } from '../route';

function callGet(token: string) {
  return GET(new NextRequest(`http://localhost/api/coach-invitations/${token}`), {
    params: Promise.resolve({ token }),
  });
}

describe('GET /api/coach-invitations/[token]', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockReportApiError.mockReturnValue(NextResponse.json({ error: 'INTERNAL' }, { status: 500 }));
  });

  it('retorna 400 para token curto', async () => {
    const res = await callGet('short');
    expect(res.status).toBe(400);
    expect(mockInspect).not.toHaveBeenCalled();
  });

  it('retorna 404 quando convite não existe', async () => {
    mockInspect.mockResolvedValueOnce({ valid: false, reason: 'NOT_FOUND' });
    const res = await callGet('valid-length-token-123');
    expect(res.status).toBe(404);
  });

  it('retorna 410 quando convite expirou', async () => {
    mockInspect.mockResolvedValueOnce({ valid: false, reason: 'EXPIRED' });
    const res = await callGet('valid-length-token-123');
    expect(res.status).toBe(410);
  });

  it('retorna 200 com Cache-Control private no-store quando válido', async () => {
    mockInspect.mockResolvedValueOnce({ valid: true, athleteName: 'João' });
    const res = await callGet('valid-length-token-123');
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toContain('no-store');
  });

  it('delega erro inesperado para reportApiError (500)', async () => {
    mockInspect.mockRejectedValueOnce(new Error('db fail'));
    const res = await callGet('valid-length-token-123');
    expect(res.status).toBe(500);
    expect(mockReportApiError).toHaveBeenCalled();
  });
});
