const mockWithAccessHandler = jest.fn();
const mockWithMinorTenantTx = jest.fn();
const mockPersist = jest.fn();
const mockReportApiError = jest.fn();
const mockLogError = jest.fn();

jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: (...args: unknown[]) => mockWithAccessHandler(...args),
}));
jest.mock('@/lib/db/minor-tenant-dal', () => ({
  withMinorTenantTx: (...args: unknown[]) => mockWithMinorTenantTx(...args),
}));
jest.mock('../consent-post.logic', () => ({
  persistGuardianConsent: (...args: unknown[]) => mockPersist(...args),
}));
jest.mock('@/lib/api.logic', () => ({
  reportApiError: (...args: unknown[]) => mockReportApiError(...args),
}));
jest.mock('@/lib/logger', () => ({
  logger: { error: (...args: unknown[]) => mockLogError(...args) },
}));

import { NextRequest, NextResponse } from 'next/server';
import { POST } from '../route';

const GUARDIAN_USER = { id: 'g-1', role: 'RESPONSAVEL' };

function makeRequest(body: unknown) {
  return new NextRequest('http://localhost/api/guardians/consent', {
    method: 'POST',
    headers: { 'user-agent': 'jest-ua', 'x-forwarded-for': '127.0.0.1' },
    body: JSON.stringify(body),
  });
}

function mockLink(result: unknown) {
  const findFirst = jest.fn().mockResolvedValue(result);
  mockWithMinorTenantTx.mockImplementationOnce((_ctx, fn) => fn({ guardianLink: { findFirst } }));
}

describe('POST /api/guardians/consent', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockWithAccessHandler.mockImplementation((_req, _action, _ct, handler) =>
      handler({ user: GUARDIAN_USER }),
    );
    mockReportApiError.mockReturnValue(NextResponse.json({ error: 'INTERNAL' }, { status: 500 }));
  });

  it('repassa 401 sem autenticação', async () => {
    mockWithAccessHandler.mockResolvedValueOnce(NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 }));
    const res = await POST(makeRequest({ playerId: 'p-1', purpose: 'STATS', action: 'grant' }));
    expect(res.status).toBe(401);
  });

  it('retorna 400 para payload inválido', async () => {
    const res = await POST(makeRequest({ playerId: '', purpose: 'INVALID', action: 'grant' }));
    expect(res.status).toBe(400);
  });

  it('retorna 400 DATA_REVOCATION_NOT_ALLOWED ao tentar revogar DATA', async () => {
    const res = await POST(makeRequest({ playerId: 'p-1', purpose: 'DATA', action: 'revoke' }));
    const body = await res.json();
    expect(res.status).toBe(400);
    expect(body.error).toBe('DATA_REVOCATION_NOT_ALLOWED');
  });

  it('retorna 403 quando vínculo não existe ou não está confirmado', async () => {
    mockLink(null);
    const res = await POST(makeRequest({ playerId: 'p-1', purpose: 'STATS', action: 'grant' }));
    expect(res.status).toBe(403);
  });

  it('retorna 403 quando atleta não é menor de 18 anos', async () => {
    mockLink({ player: { birthDate: new Date('1990-01-01'), userId: 'u-adult' } });
    const res = await POST(makeRequest({ playerId: 'p-1', purpose: 'STATS', action: 'grant' }));
    expect(res.status).toBe(403);
  });

  it('retorna 403 quando atleta tenta consentir por si mesmo', async () => {
    mockLink({ player: { birthDate: new Date('2015-01-01'), userId: 'g-1' } });
    const res = await POST(makeRequest({ playerId: 'p-1', purpose: 'STATS', action: 'grant' }));
    expect(res.status).toBe(403);
  });

  it('retorna 200 e chama persistGuardianConsent para menor sob tutela', async () => {
    mockLink({ player: { birthDate: new Date('2015-01-01'), userId: 'u-minor' } });
    mockPersist.mockResolvedValueOnce(undefined);
    const res = await POST(makeRequest({ playerId: 'p-1', purpose: 'BROADCAST', action: 'grant', termsVersion: '2.0' }));
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body).toEqual({ ok: true, playerId: 'p-1', purpose: 'BROADCAST', action: 'grant' });
    expect(mockPersist).toHaveBeenCalledWith(expect.objectContaining({
      guardianUserId: 'g-1',
      playerId: 'p-1',
      purpose: 'BROADCAST',
      action: 'grant',
      userAgent: 'jest-ua',
    }));
  });

  it('delega erro inesperado para reportApiError (500)', async () => {
    mockWithMinorTenantTx.mockRejectedValueOnce(new Error('db fail'));
    const res = await POST(makeRequest({ playerId: 'p-1', purpose: 'STATS', action: 'grant' }));
    expect(res.status).toBe(500);
    expect(mockLogError).toHaveBeenCalled();
  });
});
