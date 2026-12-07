import { NextRequest } from 'next/server';
import bcrypt from 'bcryptjs';

const mockPrisma = {
  user: { findUnique: jest.fn(), update: jest.fn() },
  passwordResetRequest: { updateMany: jest.fn() },
  $transaction: jest.fn((ops: Promise<unknown>[]) => Promise.all(ops)),
};
const mockInvalidateActor = jest.fn();
const mockInvalidateSessionCache = jest.fn();
const mockGetAccessUser = jest.fn();

let POST: (req: NextRequest) => Promise<Response>;

function makeReq(body: unknown): NextRequest {
  return new NextRequest('http://localhost:3000/api/auth/change-password', {
    method: 'POST',
    body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '203.0.113.30' },
  });
}

beforeEach(async () => {
  jest.resetModules();
  jest.clearAllMocks();
  mockGetAccessUser.mockResolvedValue({ id: 'user-1' });
  mockPrisma.user.update.mockResolvedValue({});
  mockPrisma.passwordResetRequest.updateMany.mockResolvedValue({ count: 1 });
  mockPrisma.$transaction.mockImplementation((ops: Promise<unknown>[]) => Promise.all(ops));

  jest.doMock('@/lib/prisma', () => ({ prisma: mockPrisma }));
  jest.doMock('@/lib/auth-credentials.logic', () => ({ getAccessUserFromRequest: mockGetAccessUser }));
  jest.doMock('@/services/accessService', () => ({ invalidateActor: mockInvalidateActor }));
  jest.doMock('@/lib/session-version.logic', () => ({ invalidateSessionCache: mockInvalidateSessionCache }));
  jest.doMock('@/services/access-event.service', () => ({ recordAccessEvent: jest.fn().mockResolvedValue(undefined) }));
  jest.doMock('@/services/audit-log.service', () => ({ writeAuditLog: jest.fn().mockResolvedValue({ id: 'al-1' }) }));

  const mod = await import('../route');
  POST = mod.POST;
});

describe('POST /api/auth/change-password', () => {
  it('incrementa sessionVersion, revoga tokens de reset pendentes e limpa cookies', async () => {
    const oldHash = await bcrypt.hash('SenhaAntiga1', 4);
    mockPrisma.user.findUnique.mockResolvedValue({
      id: 'user-1',
      passwordHash: oldHash,
      mustChangePassword: false,
      tempPasswordExpiresAt: null,
    });

    const res = await POST(makeReq({ currentPassword: 'SenhaAntiga1', newPassword: 'NovaSenha123' }));
    expect(res.status).toBe(200);
    expect(mockPrisma.$transaction).toHaveBeenCalledTimes(1);
    expect(mockPrisma.user.update).toHaveBeenCalledWith({
      where: { id: 'user-1' },
      data: expect.objectContaining({
        mustChangePassword: false,
        tempPasswordExpiresAt: null,
        sessionVersion: { increment: 1 },
      }),
    });
    expect(mockPrisma.passwordResetRequest.updateMany).toHaveBeenCalledWith({
      where: { userId: 'user-1', status: { in: ['PENDING', 'LINK_ISSUED'] } },
      data: { status: 'REJECTED', tokenHash: null, tokenExpiresAt: null },
    });
    expect(mockInvalidateActor).toHaveBeenCalledWith('user-1');
    expect(mockInvalidateSessionCache).toHaveBeenCalledWith('user-1');
    expect(res.headers.getSetCookie().every((c) => c.includes('Max-Age=0'))).toBe(true);
  });
});
