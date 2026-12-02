jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: (_req: unknown, _perm: unknown, _ctx: unknown, handler: (ctx: { user: { id: string } }) => unknown) =>
    handler({ user: { id: 'admin-1' } }),
}));
jest.mock('@/lib/prisma', () => ({
  prisma: {
    trainingCenter: { findUnique: jest.fn(), update: jest.fn() },
    membership: { findMany: jest.fn() },
    notification: { createMany: jest.fn() },
    auditLog: { create: jest.fn() },
  },
}));
jest.mock('@/lib/logger', () => ({ logger: { error: jest.fn() } }));

import { NextRequest } from 'next/server';
import { PATCH } from '../route';
import { prisma } from '@/lib/prisma';

describe('PATCH /api/admin/clubs/[id]/billing-exempt', () => {
  beforeEach(() => jest.clearAllMocks());

  it('agenda revogação +30d, notifica gestores e registra AuditLog quando billingExempt=false', async () => {
    (prisma.trainingCenter.findUnique as jest.Mock).mockResolvedValue({ id: 'ct-1', name: 'CT Alpha' });
    (prisma.trainingCenter.update as jest.Mock).mockResolvedValue({ id: 'ct-1', billingExempt: false });
    (prisma.membership.findMany as jest.Mock).mockResolvedValue([{ userId: 'gestor-1' }]);

    const req = new NextRequest('http://localhost/api/admin/clubs/ct-1/billing-exempt', {
      method: 'PATCH',
      body: JSON.stringify({ billingExempt: false }),
    });
    const res = await PATCH(req, { params: Promise.resolve({ id: 'ct-1' }) });

    expect(res.status).toBe(200);
    expect(prisma.notification.createMany).toHaveBeenCalledWith(
      expect.objectContaining({
        data: [expect.objectContaining({ recipientId: 'gestor-1', type: 'BILLING_EXEMPT_REVOKED' })],
      }),
    );
    expect(prisma.auditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ action: 'BILLING_EXEMPT_REVOCATION_SCHEDULED', ctId: 'ct-1' }),
      }),
    );
  });

  it('limpa revogação agendada e registra AuditLog quando billingExempt=true', async () => {
    (prisma.trainingCenter.findUnique as jest.Mock).mockResolvedValue({ id: 'ct-1', name: 'CT Alpha' });
    (prisma.trainingCenter.update as jest.Mock).mockResolvedValue({ id: 'ct-1', billingExempt: true });

    const req = new NextRequest('http://localhost/api/admin/clubs/ct-1/billing-exempt', {
      method: 'PATCH',
      body: JSON.stringify({ billingExempt: true }),
    });
    const res = await PATCH(req, { params: Promise.resolve({ id: 'ct-1' }) });

    expect(res.status).toBe(200);
    expect(prisma.notification.createMany).not.toHaveBeenCalled();
    expect(prisma.auditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ action: 'BILLING_EXEMPT_GRANTED', ctId: 'ct-1' }),
      }),
    );
  });
});
