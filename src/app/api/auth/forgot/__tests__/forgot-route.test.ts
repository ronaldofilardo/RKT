import { NextRequest } from 'next/server';

const mockPrisma = {
  user: { findFirst: jest.fn() },
  passwordResetRequest: {
    findFirst: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    updateMany: jest.fn(),
  },
  loginAttempt: { count: jest.fn(), create: jest.fn() },
};

let POST: (req: NextRequest) => Promise<Response>;

function makeReq(body: unknown, ip = '203.0.113.10'): NextRequest {
  return new NextRequest('http://localhost:3000/api/auth/forgot', {
    method: 'POST',
    body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json', 'x-forwarded-for': ip },
  });
}

beforeEach(async () => {
  jest.resetModules();
  jest.clearAllMocks();
  delete process.env.ENABLE_FORGOT_RATELIMIT;
  mockPrisma.loginAttempt.count.mockResolvedValue(0);
  mockPrisma.loginAttempt.create.mockResolvedValue({});
  mockPrisma.user.findFirst.mockResolvedValue(null);
  mockPrisma.passwordResetRequest.findFirst.mockResolvedValue(null);
  mockPrisma.passwordResetRequest.create.mockResolvedValue({ id: 'pr-1' });
  jest.doMock('@/lib/prisma', () => ({ prisma: mockPrisma }));
  const mod = await import('../route');
  POST = mod.POST;
});

describe('POST /api/auth/forgot', () => {
  it('aceita contact com DDI 55, grava requestIpHash e não revoga LINK_ISSUED', async () => {
    mockPrisma.user.findFirst.mockResolvedValue({ id: 'u-1' });
    const res = await POST(makeReq({ identifier: 'ronaldo@rkt.com', contact: '5541992415220' }));

    expect(res.status).toBe(200);
    expect(mockPrisma.passwordResetRequest.create).toHaveBeenCalledWith({
      data: {
        userId: 'u-1',
        status: 'PENDING',
        contactHint: '41992415220',
        requestIpHash: expect.stringMatching(/^v2:[a-f0-9]{64}$/),
      },
    });
    expect(mockPrisma.passwordResetRequest.update).not.toHaveBeenCalled();
    expect(mockPrisma.passwordResetRequest.updateMany).not.toHaveBeenCalled();
  });

  it('rejeita contact acima de 13 dígitos com 400 VALIDATION_ERROR', async () => {
    const res = await POST(makeReq({ identifier: 'ronaldo@rkt.com', contact: '55419924152201' }));
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error).toBe('VALIDATION_ERROR');
  });

  it('registra tentativa por ipHash mesmo para usuário inexistente e bloqueia após limite', async () => {
    process.env.ENABLE_FORGOT_RATELIMIT = 'true';
    mockPrisma.loginAttempt.count.mockResolvedValueOnce(0).mockResolvedValueOnce(3);

    const first = await POST(makeReq({ identifier: 'naoexiste@rkt.com' }));
    expect(first.status).toBe(200);
    expect(mockPrisma.loginAttempt.create).toHaveBeenCalledWith({
      data: {
        ipHash: expect.stringMatching(/^v2:[a-f0-9]{64}$/),
        cpf: 'auth:forgot',
        success: false,
      },
    });

    const blocked = await POST(makeReq({ identifier: 'naoexiste@rkt.com' }));
    expect(blocked.status).toBe(429);
    const json = await blocked.json();
    expect(json.error).toBe('RATE_LIMIT');
  });
});
