import { NextRequest } from 'next/server';
import { POST } from '../route';
import { prisma } from '@/lib/prisma';

jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: jest.fn(async (_req, _perm, _ctx, handler) =>
    handler({ user: { id: 'admin-1', role: 'ADMIN' } }),
  ),
}));

jest.mock('@/lib/prisma', () => ({
  prisma: {
    subscription: { findUnique: jest.fn(), update: jest.fn() },
    auditLog: { create: jest.fn() },
  },
}));

const mockPrisma = prisma as jest.Mocked<typeof prisma>;

describe('POST /api/admin/subscriptions/[id]/reactivate', () => {
  beforeEach(() => jest.clearAllMocks());

  const makeReq = (body: unknown) =>
    new NextRequest('http://localhost/api/admin/subscriptions/sub-1/reactivate', {
      method: 'POST',
      body: JSON.stringify(body),
    });

  it('retorna 404 se assinatura não existe', async () => {
    (mockPrisma.subscription.findUnique as jest.Mock).mockResolvedValueOnce(null);
    const res = await POST(makeReq({ reason: 'Solicitação formal do clube' }), {
      params: Promise.resolve({ id: 'sub-1' }),
    });
    expect(res.status).toBe(404);
  });

  it('retorna 400 se assinatura já está ACTIVE', async () => {
    (mockPrisma.subscription.findUnique as jest.Mock).mockResolvedValueOnce({
      id: 'sub-1', status: 'ACTIVE', ctId: 'ct-1', userId: null,
    });
    const res = await POST(makeReq({ reason: 'Solicitação formal do clube' }), {
      params: Promise.resolve({ id: 'sub-1' }),
    });
    expect(res.status).toBe(400);
  });

  it('reativa assinatura INACTIVE e grava AuditLog', async () => {
    (mockPrisma.subscription.findUnique as jest.Mock).mockResolvedValueOnce({
      id: 'sub-1', status: 'INACTIVE', ctId: 'ct-1', userId: null,
    });
    (mockPrisma.subscription.update as jest.Mock).mockResolvedValueOnce({
      id: 'sub-1', status: 'ACTIVE', ctId: 'ct-1', userId: null,
    });

    const res = await POST(makeReq({ reason: 'Regularização solicitada pelo clube' }), {
      params: Promise.resolve({ id: 'sub-1' }),
    });
    expect(res.status).toBe(200);
    expect(mockPrisma.subscription.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'sub-1' },
        data: {
          status: 'ACTIVE',
          pastDueSince: null,
          inactivatedAt: null,
          rescissionReason: null,
          currentPeriodEnd: expect.any(Date),
        },
      }),
    );
    expect(mockPrisma.auditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ action: 'SUBSCRIPTION_REACTIVATED', resourceId: 'sub-1' }),
      }),
    );
  });
});
