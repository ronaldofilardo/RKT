import {
  checkLoginIpBurstLimit,
  checkLoginRateLimit,
  MAX_LOGIN_ATTEMPTS,
  MAX_LOGIN_BURST_REQUESTS,
  RETRY_AFTER_SECONDS,
} from '../login-ratelimit.logic';
import { consumeRateLimitBucket } from '@/lib/db-ratelimit.logic';
import { prisma } from '@/lib/prisma';
import { RateLimitError } from '@/lib/errors';

jest.mock('@/lib/db-ratelimit.logic', () => ({
  consumeRateLimitBucket: jest.fn(),
}));

jest.mock('@/lib/prisma', () => ({
  prisma: {
    loginAttempt: {
      count: jest.fn(),
      findFirst: jest.fn(),
      create: jest.fn().mockResolvedValue({ id: 'att-1' }),
    },
  },
}));

describe('login-ratelimit burst e retryAfter real', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env = { ...originalEnv, ENABLE_LOGIN_RATELIMIT: 'true' };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('ignora ip unknown no bucket de burst', async () => {
    await expect(checkLoginIpBurstLimit('unknown')).resolves.toBeUndefined();
    expect(consumeRateLimitBucket).not.toHaveBeenCalled();
  });

  it('bloqueia com 429 e retryAfter real quando bucket de burst excede limite', async () => {
    (consumeRateLimitBucket as jest.Mock).mockResolvedValue({
      allowed: false,
      count: MAX_LOGIN_BURST_REQUESTS + 1,
      retryAfter: 42,
    });

    await expect(checkLoginIpBurstLimit('10.0.0.9')).rejects.toMatchObject({
      status: 429,
      retryAfterSeconds: 42,
    });
  });

  it('aplica fail-open quando consumeRateLimitBucket lança erro', async () => {
    (consumeRateLimitBucket as jest.Mock).mockRejectedValue(new Error('db down'));

    await expect(checkLoginIpBurstLimit('10.0.0.9')).resolves.toBeUndefined();
  });

  it('calcula retryAfter real baseado na tentativa mais antiga na janela', async () => {
    const oldestAt = new Date(Date.now() - 240 * 1000);
    (prisma.loginAttempt.count as jest.Mock).mockResolvedValue(MAX_LOGIN_ATTEMPTS);
    (prisma.loginAttempt.findFirst as jest.Mock).mockResolvedValue({ createdAt: oldestAt });

    const error = await checkLoginRateLimit('10.0.0.1').catch((e: unknown) => e);
    expect(error).toBeInstanceOf(RateLimitError);
    expect((error as RateLimitError).retryAfterSeconds).toBeLessThanOrEqual(61);
    expect((error as RateLimitError).retryAfterSeconds).toBeGreaterThanOrEqual(55);
  });

  it('faz fallback para RETRY_AFTER_SECONDS quando findFirst falha', async () => {
    (prisma.loginAttempt.count as jest.Mock).mockResolvedValue(MAX_LOGIN_ATTEMPTS);
    (prisma.loginAttempt.findFirst as jest.Mock).mockRejectedValue(new Error('timeout'));

    await expect(checkLoginRateLimit('10.0.0.1')).rejects.toMatchObject({
      status: 429,
      retryAfterSeconds: RETRY_AFTER_SECONDS,
    });
  });
});
