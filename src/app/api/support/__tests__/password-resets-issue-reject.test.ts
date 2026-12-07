import { describe, it, expect, beforeEach } from '@jest/globals';
import { NextRequest } from 'next/server';

const mockPrisma = {
  passwordResetRequest: {
    findUnique: jest.fn(),
    update: jest.fn(),
    updateMany: jest.fn(),
  },
  auditLog: { create: jest.fn() },
  $transaction: jest.fn((ops: Promise<unknown>[]) => Promise.all(ops)),
};

jest.mock('@/lib/prisma', () => ({ prisma: mockPrisma }));
jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: jest.fn((_req, _perm, _ctx, handler: (p: { user: { id: string }; actor: { id: string; roles: string[] } }) => unknown) =>
    handler({ user: { id: 'u-support-1' }, actor: { id: 'u-support-1', roles: ['SUPORTE'] } }),
  ),
}));
jest.mock('@/core/access', () => ({ getProfiles: jest.fn().mockReturnValue(['SUPORTE']) }));
jest.mock('@/app/api/support/access-requests/support-access.logic', () => ({ isProtectedTarget: jest.fn() }));

describe('/api/support/password-resets/[id]/issue e /reject', () => {
  let isProtectedTargetMock: jest.Mock;

  beforeEach(async () => {
    jest.clearAllMocks();
    const supportLogic = await import('@/app/api/support/access-requests/support-access.logic');
    isProtectedTargetMock = supportLogic.isProtectedTarget as unknown as jest.Mock;
    isProtectedTargetMock.mockResolvedValue(false);
    mockPrisma.passwordResetRequest.updateMany.mockResolvedValue({ count: 0 });
    mockPrisma.passwordResetRequest.update.mockResolvedValue({});
    mockPrisma.auditLog.create.mockResolvedValue({ id: 'al-1' });
    mockPrisma.$transaction.mockImplementation((ops: Promise<unknown>[]) => Promise.all(ops));
  });

  it('issue gera link de 30 min, grava issuedByUserId e revoga LINK_ISSUED anterior', async () => {
    mockPrisma.passwordResetRequest.findUnique.mockResolvedValue({ id: 'req-1', userId: 'u-1', status: 'PENDING' });
    const { POST } = await import('../password-resets/[id]/issue/route');
    const res = await POST(new NextRequest('http://localhost:3000', { method: 'POST' }), { params: Promise.resolve({ id: 'req-1' }) });

    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.token).toHaveLength(64);
    expect(mockPrisma.passwordResetRequest.updateMany).toHaveBeenCalledWith({
      where: { userId: 'u-1', status: 'LINK_ISSUED', id: { not: 'req-1' } },
      data: { status: 'REJECTED', tokenHash: null, tokenExpiresAt: null },
    });
    expect(mockPrisma.passwordResetRequest.update).toHaveBeenCalledWith({
      where: { id: 'req-1' },
      data: expect.objectContaining({
        status: 'LINK_ISSUED',
        issuedByUserId: 'u-support-1',
        tokenHash: expect.any(String),
        tokenExpiresAt: expect.any(Date),
      }),
    });
  });

  it('issue retorna 404 quando pedido não está PENDING', async () => {
    mockPrisma.passwordResetRequest.findUnique.mockResolvedValue({ id: 'req-1', userId: 'u-1', status: 'DONE' });
    const { POST } = await import('../password-resets/[id]/issue/route');
    const res = await POST(new NextRequest('http://localhost:3000', { method: 'POST' }), { params: Promise.resolve({ id: 'req-1' }) });
    expect(res.status).toBe(404);
  });

  it('reject marca pedido como REJECTED e registra auditLog', async () => {
    mockPrisma.passwordResetRequest.findUnique.mockResolvedValue({ id: 'req-2', userId: 'u-2', status: 'PENDING' });
    const { POST } = await import('../password-resets/[id]/reject/route');
    const res = await POST(new NextRequest('http://localhost:3000', { method: 'POST' }), { params: Promise.resolve({ id: 'req-2' }) });

    expect(res.status).toBe(200);
    expect(mockPrisma.passwordResetRequest.update).toHaveBeenCalledWith({
      where: { id: 'req-2' },
      data: { status: 'REJECTED', tokenHash: null, tokenExpiresAt: null, issuedByUserId: 'u-support-1' },
    });
    expect(mockPrisma.auditLog.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ action: 'PASSWORD_RESET_REQUEST_REJECTED', resourceId: 'req-2' }),
    });
  });

  it('reject bloqueia conta protegida para suporte não-ADMIN', async () => {
    mockPrisma.passwordResetRequest.findUnique.mockResolvedValue({ id: 'req-3', userId: 'u-admin', status: 'PENDING' });
    isProtectedTargetMock.mockResolvedValue(true);
    const { POST } = await import('../password-resets/[id]/reject/route');
    const res = await POST(new NextRequest('http://localhost:3000', { method: 'POST' }), { params: Promise.resolve({ id: 'req-3' }) });
    expect(res.status).toBe(403);
  });
});
