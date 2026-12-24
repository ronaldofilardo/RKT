const mockWithAccessHandler = jest.fn();
const mockWithMinorTenantTx = jest.fn();
const mockReportApiError = jest.fn();
const mockLogError = jest.fn();

jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: (...args: unknown[]) => mockWithAccessHandler(...args),
}));
jest.mock('@/lib/db/minor-tenant-dal', () => ({
  withMinorTenantTx: (...args: unknown[]) => mockWithMinorTenantTx(...args),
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
const GUARDIAN_ACTOR = { guardianOfPlayerIds: ['p-minor-1'] };

function makeRequest(body: unknown) {
  return new NextRequest('http://localhost/api/consents', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

describe('POST /api/consents', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockWithAccessHandler.mockImplementation((_req, _action, _ct, handler) =>
      handler({ user: GUARDIAN_USER, actor: GUARDIAN_ACTOR }),
    );
    mockReportApiError.mockReturnValue(NextResponse.json({ error: 'INTERNAL' }, { status: 500 }));
  });

  it('repassa 401 quando withAccessHandler bloqueia requisição sem sessão', async () => {
    mockWithAccessHandler.mockResolvedValueOnce(NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 }));
    const res = await POST(makeRequest({ playerId: 'p-minor-1', termsVersion: '2.0' }));
    expect(res.status).toBe(401);
    expect(mockWithAccessHandler).toHaveBeenCalledWith(expect.anything(), 'guardian:link', null, expect.any(Function));
  });

  it('retorna 400 para payload inválido', async () => {
    const res = await POST(makeRequest({ playerId: '', termsVersion: '2.0' }));
    const body = await res.json();
    expect(res.status).toBe(400);
    expect(body.error).toBe('VALIDATION_ERROR');
  });

  it('retorna 403 quando usuário não é responsável confirmado do atleta', async () => {
    const res = await POST(makeRequest({ playerId: 'p-other', termsVersion: '2.0' }));
    expect(res.status).toBe(403);
    expect(mockWithMinorTenantTx).not.toHaveBeenCalled();
  });

  it('retorna 201 e cria ConsentRecord DATA via withMinorTenantTx', async () => {
    const create = jest.fn().mockResolvedValue({ id: 'c-1', purpose: 'DATA', playerId: 'p-minor-1' });
    mockWithMinorTenantTx.mockImplementationOnce((_ctx, fn) => fn({ consentRecord: { create } }));
    const res = await POST(makeRequest({ playerId: 'p-minor-1', termsVersion: '2.0' }));
    const body = await res.json();
    expect(res.status).toBe(201);
    expect(body.id).toBe('c-1');
    expect(create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ guardianUserId: 'g-1', playerId: 'p-minor-1', purpose: 'DATA', termsVersion: '2.0' }),
    }));
  });

  it('delega erro inesperado para reportApiError (500)', async () => {
    mockWithMinorTenantTx.mockRejectedValueOnce(new Error('db down'));
    const res = await POST(makeRequest({ playerId: 'p-minor-1', termsVersion: '2.0' }));
    expect(res.status).toBe(500);
    expect(mockLogError).toHaveBeenCalled();
    expect(mockReportApiError).toHaveBeenCalled();
  });
});
