import { NextRequest } from 'next/server';

const mockGetUser = jest.fn();
const mockFindFirst = jest.fn();
const mockUpdate = jest.fn();
const mockAuditCreate = jest.fn();
const mockCancelAsaas = jest.fn();

jest.mock('@/lib/auth', () => ({ getUserFromRequestScoped: (...args: unknown[]) => mockGetUser(...args) }));
jest.mock('@/lib/prisma', () => ({
  prisma: {
    subscription: {
      findFirst: (...args: unknown[]) => mockFindFirst(...args),
      update: (...args: unknown[]) => mockUpdate(...args),
    },
    auditLog: { create: (...args: unknown[]) => mockAuditCreate(...args) },
  },
}));
jest.mock('@/lib/asaas/asaas-subscription.service', () => ({
  cancelarAssinaturaAsaas: (...args: unknown[]) => mockCancelAsaas(...args),
}));
jest.mock('@/lib/logger', () => ({ logger: { warn: jest.fn(), error: jest.fn(), info: jest.fn() } }));

import { POST } from '../route';

function req(body?: unknown) {
  return new NextRequest('http://localhost/api/billing/subscription/cancel', {
    method: 'POST',
    body: body ? JSON.stringify(body) : '{}',
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('POST /api/billing/subscription/cancel', () => {
  beforeEach(() => jest.clearAllMocks());

  it('retorna 401 sem autenticação', async () => {
    mockGetUser.mockResolvedValue(null);
    const res = await POST(req());
    expect(res.status).toBe(401);
  });

  it('retorna 404 quando não há assinatura pessoal ativa', async () => {
    mockGetUser.mockResolvedValue({ id: 'u1' });
    mockFindFirst.mockResolvedValue(null);
    const res = await POST(req());
    expect(res.status).toBe(404);
  });

  it('cancela no Asaas, atualiza status e grava auditoria', async () => {
    mockGetUser.mockResolvedValue({ id: 'u1' });
    mockFindFirst.mockResolvedValue({
      id: 'sub-1', planTier: 'ATLETA_PRO', cycle: 'MONTHLY', status: 'ACTIVE', asaasSubscriptionId: 'asaas-sub-1',
    });
    mockCancelAsaas.mockResolvedValue({ deleted: true });
    mockUpdate.mockResolvedValue({ id: 'sub-1', status: 'CANCELED', rescissionReason: 'Sem uso' });
    mockAuditCreate.mockResolvedValue({ id: 'aud-1' });

    const res = await POST(req({ reason: 'Sem uso' }));
    expect(res.status).toBe(200);
    expect(mockCancelAsaas).toHaveBeenCalledWith('asaas-sub-1');
    expect(mockUpdate).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: 'sub-1' },
      data: { status: 'CANCELED', rescissionReason: 'Sem uso' },
    }));
    expect(mockAuditCreate).toHaveBeenCalledTimes(1);
  });
});
