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
import { PATCH } from '../route';

const GUARDIAN_USER = { id: 'g-1', role: 'RESPONSAVEL' };

function makeCall(id: string) {
  const req = new NextRequest(`http://localhost/api/consents/${id}`, { method: 'PATCH' });
  return PATCH(req, { params: Promise.resolve({ id }) });
}

describe('PATCH /api/consents/[id]', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockWithAccessHandler.mockImplementation((_req, _action, _ct, handler) =>
      handler({ user: GUARDIAN_USER }),
    );
    mockReportApiError.mockReturnValue(NextResponse.json({ error: 'INTERNAL' }, { status: 500 }));
  });

  it('repassa 401 quando usuário não está autenticado', async () => {
    mockWithAccessHandler.mockResolvedValueOnce(NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 }));
    const res = await makeCall('c-1');
    expect(res.status).toBe(401);
    expect(mockWithAccessHandler).toHaveBeenCalledWith(expect.anything(), 'guardian:link', null, expect.any(Function));
  });

  it('retorna 404 quando consentimento não existe', async () => {
    const findUnique = jest.fn().mockResolvedValue(null);
    mockWithMinorTenantTx.mockImplementationOnce((_ctx, fn) => fn({ consentRecord: { findUnique } }));
    const res = await makeCall('c-missing');
    expect(res.status).toBe(404);
  });

  it('retorna 403 quando outro responsável tenta revogar', async () => {
    const findUnique = jest.fn().mockResolvedValue({ id: 'c-1', guardianUserId: 'g-other' });
    const update = jest.fn();
    mockWithMinorTenantTx.mockImplementationOnce((_ctx, fn) => fn({ consentRecord: { findUnique, update } }));
    const res = await makeCall('c-1');
    expect(res.status).toBe(403);
    expect(update).not.toHaveBeenCalled();
  });

  it('retorna 200 e grava revokedAt quando responsável outorgante revoga', async () => {
    const findUnique = jest.fn().mockResolvedValue({ id: 'c-1', guardianUserId: 'g-1' });
    const update = jest.fn().mockResolvedValue({ id: 'c-1', revokedAt: new Date().toISOString() });
    mockWithMinorTenantTx.mockImplementationOnce((_ctx, fn) => fn({ consentRecord: { findUnique, update } }));
    const res = await makeCall('c-1');
    expect(res.status).toBe(200);
    expect(update).toHaveBeenCalledWith({
      where: { id: 'c-1' },
      data: { revokedAt: expect.any(Date) },
    });
  });

  it('delega erro inesperado para reportApiError (500)', async () => {
    mockWithMinorTenantTx.mockRejectedValueOnce(new Error('db fail'));
    const res = await makeCall('c-1');
    expect(res.status).toBe(500);
    expect(mockLogError).toHaveBeenCalled();
    expect(mockReportApiError).toHaveBeenCalled();
  });
});
