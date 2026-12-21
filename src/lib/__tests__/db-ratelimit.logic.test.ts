jest.mock('@/lib/prisma', () => ({
  prisma: {
    $queryRaw: jest.fn(),
    $executeRaw: jest.fn().mockResolvedValue(0),
  },
}));

import { prisma } from '@/lib/prisma';
import { consumeRateLimitBucket } from '../db-ratelimit.logic';

describe('consumeRateLimitBucket (V-22 Postgres rate limiter)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('permite requisição quando count <= maxAttempts', async () => {
    (prisma.$queryRaw as jest.Mock).mockResolvedValueOnce([{ count: 1 }]);
    const result = await consumeRateLimitBucket({
      namespace: 'auth:signup',
      identifier: '198.51.100.1',
      maxAttempts: 5,
      windowSeconds: 3600,
      nowMs: 1_700_000_000_000,
    });
    expect(result.allowed).toBe(true);
    expect(result.count).toBe(1);
    expect(result.retryAfter).toBeGreaterThan(0);
    expect(prisma.$queryRaw).toHaveBeenCalledTimes(1);
  });

  it('bloqueia requisição quando count > maxAttempts', async () => {
    (prisma.$queryRaw as jest.Mock).mockResolvedValueOnce([{ count: 6 }]);
    const result = await consumeRateLimitBucket({
      namespace: 'auth:signup-gestor',
      identifier: '198.51.100.2',
      maxAttempts: 5,
      windowSeconds: 3600,
      nowMs: 1_700_000_000_000,
    });
    expect(result.allowed).toBe(false);
    expect(result.count).toBe(6);
    expect(result.retryAfter).toBeGreaterThan(0);
    expect(result.retryAfter).toBeLessThanOrEqual(3600);
  });
});
