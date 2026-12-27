import { NextRequest } from 'next/server';
import bcrypt from 'bcryptjs';

const mockPrisma = {
  user: { findUnique: jest.fn(), update: jest.fn() },
  passwordResetRequest: { updateMany: jest.fn() },
  $transaction: jest.fn((ops: Promise<unknown>[]) => Promise.all(ops)),
};
const mockRecordLayer1 = jest.fn().mockResolvedValue(undefined);
let POST: (req: NextRequest) => Promise<Response>;

function makeReq(body: unknown): NextRequest {
  return new NextRequest('http://localhost:3000/api/auth/change-password', {
    method: 'POST',
    body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '203.0.113.31' },
  });
}

beforeEach(async () => {
  jest.resetModules();
  jest.clearAllMocks();
  mockPrisma.user.update.mockResolvedValue({});
  mockPrisma.passwordResetRequest.updateMany.mockResolvedValue({ count: 1 });
  mockPrisma.$transaction.mockImplementation((ops: Promise<unknown>[]) => Promise.all(ops));
  jest.doMock('@/lib/prisma', () => ({ prisma: mockPrisma }));
  jest.doMock('@/lib/auth-credentials.logic', () => ({ getAccessUserFromRequest: jest.fn().mockResolvedValue({ id: 'u1' }) }));
  jest.doMock('@/services/accessService', () => ({ invalidateActor: jest.fn() }));
  jest.doMock('@/lib/session-version.logic', () => ({ invalidateSessionCache: jest.fn() }));
  jest.doMock('@/services/access-event.service', () => ({ recordAccessEvent: jest.fn().mockResolvedValue(undefined) }));
  jest.doMock('@/services/audit-log.service', () => ({ writeAuditLog: jest.fn().mockResolvedValue({ id: 'a1' }) }));
  jest.doMock('@/services/terms-layer1.service', () => ({ recordLayer1TermsAcceptance: mockRecordLayer1 }));
  POST = (await import('../route')).POST;
});

describe('POST /api/auth/change-password (primeiro acesso)', () => {
  it('bloqueia com 400 TERMS_REQUIRED quando mustChangePassword=true sem acceptTerms', async () => {
    const hash = await bcrypt.hash('Temp1234', 4);
    mockPrisma.user.findUnique.mockResolvedValue({ id: 'u1', passwordHash: hash, mustChangePassword: true, tempPasswordExpiresAt: null });
    const res = await POST(makeReq({ currentPassword: 'Temp1234', newPassword: 'NovaSenha123' }));
    expect(res.status).toBe(400);
    expect((await res.json()).error).toBe('TERMS_REQUIRED');
    expect(mockRecordLayer1).not.toHaveBeenCalled();
  });

  it('grava TERMOS e PRIVACIDADE quando mustChangePassword=true com acceptTerms=true', async () => {
    const hash = await bcrypt.hash('Temp1234', 4);
    mockPrisma.user.findUnique.mockResolvedValue({ id: 'u1', passwordHash: hash, mustChangePassword: true, tempPasswordExpiresAt: null });
    const res = await POST(makeReq({ currentPassword: 'Temp1234', newPassword: 'NovaSenha123', acceptTerms: true }));
    expect(res.status).toBe(200);
    expect(mockRecordLayer1).toHaveBeenCalledWith(expect.objectContaining({ userId: 'u1', origin: 'INVITE' }));
  });
});
