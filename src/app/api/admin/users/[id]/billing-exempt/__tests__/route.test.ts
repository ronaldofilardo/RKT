jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: (_req: unknown, _perm: unknown, _ctx: unknown, handler: (ctx: { user: { id: string } }) => unknown) =>
    handler({ user: { id: 'admin-1' } }),
}));
jest.mock('@/lib/prisma', () => ({
  prisma: {
    user: { findUnique: jest.fn(), update: jest.fn() },
    auditLog: { create: jest.fn() },
  },
}));
jest.mock('@/lib/logger', () => ({ logger: { error: jest.fn() } }));

import { NextRequest } from 'next/server';
import { PATCH } from '../route';
import { prisma } from '@/lib/prisma';

describe('PATCH /api/admin/users/[id]/billing-exempt', () => {
  beforeEach(() => jest.clearAllMocks());

  it('retorna 404 quando usuário não existe', async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);
    const req = new NextRequest('http://localhost/api/admin/users/u-1/billing-exempt', {
      method: 'PATCH',
      body: JSON.stringify({ billingExempt: true }),
    });
    const res = await PATCH(req, { params: Promise.resolve({ id: 'u-1' }) });
    expect(res.status).toBe(404);
  });

  it('concede e revoga isenção imediatamente gravando AuditLog', async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue({ id: 'u-1' });
    (prisma.user.update as jest.Mock).mockResolvedValue({ id: 'u-1', billingExempt: false });
    const req = new NextRequest('http://localhost/api/admin/users/u-1/billing-exempt', {
      method: 'PATCH',
      body: JSON.stringify({ billingExempt: false }),
    });
    const res = await PATCH(req, { params: Promise.resolve({ id: 'u-1' }) });
    expect(res.status).toBe(200);
    expect(prisma.auditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ action: 'USER_BILLING_EXEMPT_REVOKED', resourceType: 'User', resourceId: 'u-1' }),
      }),
    );
  });
});
