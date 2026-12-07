import { describe, it, expect, beforeEach } from '@jest/globals';
import { NextRequest } from 'next/server';

const mockTx = { passwordResetRequest: { updateMany: jest.fn() } };
const mockPrisma = {
  passwordResetRequest: {
    findUnique: jest.fn(),
    updateMany: jest.fn(),
  },
  auditLog: { create: jest.fn() },
  $transaction: jest.fn((cb: (tx: typeof mockTx) => Promise<boolean>) => cb(mockTx)),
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
    mockTx.passwordResetRequest.updateMany.mockReset().mockResolvedValue({ count: 1 });
    mockPrisma.passwordResetRequest.updateMany.mockReset().mockResolvedValue({ count: 1 });
    mockPrisma.auditLog.create.mockResolvedValue({ id: 'al-1' });
    mockPrisma.$transaction.mockImplementation((cb: (tx: typeof mockTx) => Promise<boolean>) => cb(mockTx));
  });

  it('issue gera link de 30 min com claim atômico e revoga LINK_ISSUED anterior', async () => {
    mockPrisma.passwordResetRequest.findUnique.mockResolvedValue({ id: 'req-1', userId: 'u-1', status: 'PENDING' });
    const { POST } = await import('../password-resets/[id]/issue/route');
    const res = await POST(new NextRequest('http://localhost:3000', { method: 'POST' }), { params: Promise.resolve({ id: 'req-1' }) });

    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.token).toHaveLength(64);
    expect(mockTx.passwordResetRequest.updateMany).toHaveBeenNthCalledWith(1, {
      where: { id: 'req-1', status: 'PENDING' },
      data: expect.objectContaining({ status: 'LINK_ISSUED', issuedByUserId: 'u-support-1' }),
    });
    expect(mockTx.passwordResetRequest.updateMany).toHaveBeenNthCalledWith(2, {
      where: { userId: 'u-1', status: 'LINK_ISSUED', id: { not: 'req-1' } },
      data: { status: 'REJECTED', tokenHash: null, tokenExpiresAt: null },
    });
  });

  it('issue retorna 404 quando claim concorrente retorna count 0', async () => {
    mockPrisma.passwordResetRequest.findUnique.mockResolvedValue({ id: 'req-1', userId: 'u-1', status: 'PENDING' });
    mockTx.passwordResetRequest.updateMany.mockResolvedValueOnce({ count: 0 });

    const { POST } = await import('../password-resets/[id]/issue/route');
    const res = await POST(new NextRequest('http://localhost:3000', { method: 'POST' }), { params: Promise.resolve({ id: 'req-1' }) });
    expect(res.status).toBe(404);
    expect(mockPrisma.auditLog.create).not.toHaveBeenCalled();
  });

  it('reject marca pedido PENDING como REJECTED atomicamente e registra auditLog', async () => {
    mockPrisma.passwordResetRequest.findUnique.mockResolvedValue({ id: 'req-2', userId: 'u-2', status: 'PENDING' });
    const { POST } = await import('../password-resets/[id]/reject/route');
    const res = await POST(new NextRequest('http://localhost:3000', { method: 'POST' }), { params: Promise.resolve({ id: 'req-2' }) });

    expect(res.status).toBe(200);
    expect(mockPrisma.passwordResetRequest.updateMany).toHaveBeenCalledWith({
      where: { id: 'req-2', status: 'PENDING' },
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
