import { NextRequest } from 'next/server';
import { createHash } from 'crypto';
import bcrypt from 'bcryptjs';

const mockTx = { passwordResetRequest: { updateMany: jest.fn() }, user: { update: jest.fn() } };
const mockPrisma = {
  passwordResetRequest: { findFirst: jest.fn() },
  loginAttempt: { count: jest.fn(), create: jest.fn() },
  $transaction: jest.fn((cb: (tx: typeof mockTx) => Promise<boolean>) => cb(mockTx)),
};

let POST: (req: NextRequest) => Promise<Response>;

function makeReq(body: unknown, ip = '203.0.113.20'): NextRequest {
  return new NextRequest('http://localhost:3000/api/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json', 'x-forwarded-for': ip },
  });
}

beforeEach(async () => {
  jest.resetModules();
  jest.clearAllMocks();
  delete process.env.ENABLE_RESET_RATELIMIT;
  mockPrisma.loginAttempt.count.mockResolvedValue(0);
  mockPrisma.loginAttempt.create.mockResolvedValue({});
  mockPrisma.passwordResetRequest.findFirst.mockReset();
  mockTx.passwordResetRequest.updateMany.mockReset().mockResolvedValue({ count: 1 });
  mockTx.user.update.mockReset().mockResolvedValue({});
  mockPrisma.$transaction.mockImplementation((cb: (tx: typeof mockTx) => Promise<boolean>) => cb(mockTx));

  jest.doMock('@/lib/prisma', () => ({ prisma: mockPrisma }));
  jest.doMock('@/services/access-event.service', () => ({ recordAccessEvent: jest.fn().mockResolvedValue(undefined) }));
  jest.doMock('@/services/audit-log.service', () => ({ writeAuditLog: jest.fn().mockResolvedValue({ id: 'al-1' }) }));
  const mod = await import('../route');
  POST = mod.POST;
});

describe('POST /api/auth/reset-password', () => {
  it('retorna 400 para payload inválido', async () => {
    const res = await POST(makeReq({ token: 'abc', password: 'curta' }));
    expect(res.status).toBe(400);
    expect(mockTx.user.update).not.toHaveBeenCalled();
  });

  it('retorna 400 INVALID_TOKEN quando o token não existe ou expirou', async () => {
    mockPrisma.passwordResetRequest.findFirst.mockResolvedValue(null);
    const res = await POST(makeReq({ token: 'token-inexistente-123', password: 'senha1234' }));
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe('INVALID_TOKEN');
    expect(mockPrisma.passwordResetRequest.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          tokenHash: createHash('sha256').update('token-inexistente-123').digest('hex'),
          status: 'LINK_ISSUED',
        }),
      }),
    );
  });

  it('consome token atomicamente, apaga hash, revoga outros pedidos e encerra sessões', async () => {
    mockPrisma.passwordResetRequest.findFirst.mockResolvedValue({ id: 'reset-1', userId: 'user-1' });
    const res = await POST(makeReq({ token: 'token-valido-123456', password: 'NovaSenha123' }));

    expect(res.status).toBe(200);
    expect(mockTx.passwordResetRequest.updateMany).toHaveBeenNthCalledWith(1, {
      where: { id: 'reset-1', tokenHash: expect.any(String), status: 'LINK_ISSUED', tokenExpiresAt: { gt: expect.any(Date) } },
      data: { status: 'DONE', doneAt: expect.any(Date), tokenHash: null, tokenExpiresAt: null },
    });
    expect(mockTx.passwordResetRequest.updateMany).toHaveBeenNthCalledWith(2, {
      where: { userId: 'user-1', id: { not: 'reset-1' }, status: { in: ['PENDING', 'LINK_ISSUED'] } },
      data: { status: 'REJECTED', tokenHash: null, tokenExpiresAt: null },
    });
    const savedHash = mockTx.user.update.mock.calls[0][0].data.passwordHash;
    expect(await bcrypt.compare('NovaSenha123', savedHash)).toBe(true);
    expect(mockTx.user.update.mock.calls[0][0].data.sessionVersion).toEqual({ increment: 1 });
    expect(res.headers.getSetCookie().every((c) => c.includes('Max-Age=0'))).toBe(true);
  });

  it('bloqueia consumo concorrente (TOCTOU) quando updateMany retorna count 0', async () => {
    mockPrisma.passwordResetRequest.findFirst.mockResolvedValue({ id: 'reset-1', userId: 'user-1' });
    mockTx.passwordResetRequest.updateMany.mockResolvedValueOnce({ count: 0 });

    const res = await POST(makeReq({ token: 'token-valido-123456', password: 'NovaSenha123' }));
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe('INVALID_TOKEN');
    expect(mockTx.user.update).not.toHaveBeenCalled();
  });

  it('aplica rate limit por ipHash quando ENABLE_RESET_RATELIMIT=true', async () => {
    process.env.ENABLE_RESET_RATELIMIT = 'true';
    mockPrisma.loginAttempt.count.mockResolvedValue(10);

    const res = await POST(makeReq({ token: 'token-valido-123456', password: 'NovaSenha123' }));
    expect(res.status).toBe(429);
    const data = await res.json();
    expect(data.error).toBe('RATE_LIMIT');
  });
});
