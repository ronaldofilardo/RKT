import { NextRequest } from 'next/server';
import { POST } from '../route';
import { prisma } from '@/lib/prisma';

jest.mock('../../../_logic', () => ({
  getGestorCtId: jest.fn(async () => 'ct-1'),
  denyGestor: jest.fn(),
}));

jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: jest.fn(async (_req, _perm, _ctx, handler) =>
    handler({ user: { id: 'gestor-1', role: 'GESTOR' } }),
  ),
}));

jest.mock('@/lib/prisma', () => ({
  prisma: {
    trainingCenter: { findUnique: jest.fn() },
    subscription: { findFirst: jest.fn(), update: jest.fn() },
    auditLog: { create: jest.fn() },
  },
}));

const mockPrisma = prisma as jest.Mocked<typeof prisma>;

describe('POST /api/gestor/club/close-account', () => {
  beforeEach(() => jest.clearAllMocks());

  const makeReq = (body: unknown) =>
    new NextRequest('http://localhost/api/gestor/club/close-account', {
      method: 'POST',
      body: JSON.stringify(body),
    });

  it('rejeita quando nome do clube não confere', async () => {
    (mockPrisma.trainingCenter.findUnique as jest.Mock).mockResolvedValueOnce({ id: 'ct-1', name: 'Clube Alpha' });
    const res = await POST(makeReq({ reason: 'NOT_USING', clubNameConfirmation: 'Outro' }));
    expect(res.status).toBe(400);
  });

  it('bloqueia IPCA_DISAGREEMENT sem janela ativa de reajuste', async () => {
    (mockPrisma.trainingCenter.findUnique as jest.Mock).mockResolvedValueOnce({ id: 'ct-1', name: 'Clube Alpha' });
    (mockPrisma.subscription.findFirst as jest.Mock).mockResolvedValueOnce({
      id: 'sub-1', planTier: 'CT_PERFORMANCE', cycle: 'YEARLY', currentPeriodEnd: new Date(), reajusteNotifiedAt: null,
    });
    const res = await POST(makeReq({ reason: 'IPCA_DISAGREEMENT', clubNameConfirmation: 'Clube Alpha' }));
    expect(res.status).toBe(400);
  });

  it('cancela assinatura e grava AuditLog quando válido', async () => {
    (mockPrisma.trainingCenter.findUnique as jest.Mock).mockResolvedValueOnce({ id: 'ct-1', name: 'Clube Alpha' });
    (mockPrisma.subscription.findFirst as jest.Mock).mockResolvedValueOnce({
      id: 'sub-1', planTier: 'CT_PERFORMANCE', cycle: 'MONTHLY', currentPeriodEnd: new Date(), reajusteNotifiedAt: null,
    });
    const res = await POST(makeReq({ reason: 'NOT_USING', clubNameConfirmation: 'Clube Alpha' }));
    expect(res.status).toBe(200);
    expect(mockPrisma.subscription.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'sub-1' },
        data: { status: 'CANCELED', rescissionReason: 'NOT_USING' },
      }),
    );
    expect(mockPrisma.auditLog.create).toHaveBeenCalledTimes(1);
  });
});
