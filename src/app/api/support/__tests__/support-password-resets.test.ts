import { describe, it, expect, beforeEach } from '@jest/globals';
import { NextRequest } from 'next/server';

const mockPrisma = {
  user: { findUnique: jest.fn(), update: jest.fn() },
  passwordResetRequest: {
    findMany: jest.fn(),
    findFirst: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    updateMany: jest.fn(),
  },
  auditLog: { create: jest.fn() },
  $transaction: jest.fn((ops: Promise<unknown>[]) => Promise.all(ops)),
};

jest.mock('@/lib/prisma', () => ({ prisma: mockPrisma }));
jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: jest.fn((_req, _perm, _ctx, handler: (p: { user: { id: string; role: string }; actor: { id: string; roles: string[] } }) => unknown) =>
    handler({ user: { id: 'u-support-1', role: 'ANNOTATOR' }, actor: { id: 'u-support-1', roles: ['SUPORTE'] } }),
  ),
}));
jest.mock('@/core/access', () => ({ getProfiles: jest.fn().mockReturnValue(['SUPORTE']) }));
jest.mock('@/app/api/support/access-requests/support-access.logic', () => ({ isProtectedTarget: jest.fn() }));

describe('/api/support/password-resets', () => {
  let isProtectedTargetMock: jest.Mock;

  beforeEach(async () => {
    jest.clearAllMocks();
    const supportLogic = await import('@/app/api/support/access-requests/support-access.logic');
    isProtectedTargetMock = supportLogic.isProtectedTarget as unknown as jest.Mock;
    mockPrisma.passwordResetRequest.updateMany.mockResolvedValue({ count: 0 });
    mockPrisma.$transaction.mockImplementation((ops: Promise<unknown>[]) => Promise.all(ops));
  });

  it('GET purga links expirados antes de listar pedidos PENDING', async () => {
    mockPrisma.passwordResetRequest.findMany.mockResolvedValue([{ id: 'pr-pending' }]);
    const { GET } = await import('../password-resets/route');
    const res = await GET(new NextRequest('http://localhost:3000/api/support/password-resets'));

    expect(res.status).toBe(200);
    expect(mockPrisma.passwordResetRequest.updateMany).toHaveBeenCalledWith({
      where: { status: 'LINK_ISSUED', tokenExpiresAt: { lt: expect.any(Date) } },
      data: { status: 'REJECTED', tokenHash: null, tokenExpiresAt: null },
    });
    expect(mockPrisma.passwordResetRequest.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { status: 'PENDING' },
        select: {
          id: true,
          userId: true,
          status: true,
          contactHint: true,
          requestedAt: true,
          user: { select: { id: true, name: true, email: true, role: true } },
        },
      }),
    );
  });

  it('POST revoga LINK_ISSUED anteriores e cria novo registro (7 dias)', async () => {
    mockPrisma.user.findUnique.mockResolvedValue({ id: 'u-gestor-1', email: 'gestor@clube.com' });
    isProtectedTargetMock.mockResolvedValue(false);
    mockPrisma.passwordResetRequest.create.mockResolvedValue({ id: 'pr-2' });
    mockPrisma.user.update.mockResolvedValue({ id: 'u-gestor-1' });
    mockPrisma.auditLog.create.mockResolvedValue({ id: 'al-1' });

    const { POST } = await import('../password-resets/route');
    const req = new NextRequest('http://localhost:3000/api/support/password-resets', {
      method: 'POST',
      body: JSON.stringify({ userId: 'u-gestor-1' }),
    });

    const res = await POST(req);
    expect(res.status).toBe(201);
    const json = await res.json();
    expect(json.token).toHaveLength(64);
    expect(mockPrisma.$transaction).toHaveBeenCalledTimes(1);
    expect(mockPrisma.passwordResetRequest.updateMany).toHaveBeenCalledWith({
      where: { userId: 'u-gestor-1', status: 'LINK_ISSUED' },
      data: { status: 'REJECTED', tokenHash: null, tokenExpiresAt: null },
    });
    expect(mockPrisma.passwordResetRequest.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          userId: 'u-gestor-1',
          status: 'LINK_ISSUED',
          issuedByUserId: 'u-support-1',
        }),
      }),
    );
  });

  it('POST bloqueia reset de contas protegidas por suporte comum', async () => {
    mockPrisma.user.findUnique.mockResolvedValue({ id: 'u-admin-1', email: 'admin@rkt.com' });
    isProtectedTargetMock.mockResolvedValue(true);

    const { POST } = await import('../password-resets/route');
    const req = new NextRequest('http://localhost:3000/api/support/password-resets', {
      method: 'POST',
      body: JSON.stringify({ userId: 'u-admin-1' }),
    });

    const res = await POST(req);
    expect(res.status).toBe(403);
    const json = await res.json();
    expect(json.error).toBe('TARGET_NOT_ELIGIBLE');
  });
});
