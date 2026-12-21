const countsByIp = new Map<string, number>();

jest.mock('@/lib/db-ratelimit.logic', () => ({
  consumeRateLimitBucket: jest.fn(async ({ identifier, maxAttempts }: { identifier: string; maxAttempts: number }) => {
    const next = (countsByIp.get(identifier) ?? 0) + 1;
    countsByIp.set(identifier, next);
    return { allowed: next <= maxAttempts, count: next, retryAfter: 3600 };
  }),
}));

import { checkSignupRateLimit, MAX_SIGNUP_ATTEMPTS } from '../signup-ratelimit.logic';

describe('checkSignupRateLimit (per-IP, Postgres)', () => {
  const prevEnable = process.env.ENABLE_SIGNUP_RATELIMIT;

  beforeEach(() => {
    process.env.ENABLE_SIGNUP_RATELIMIT = 'true';
    countsByIp.clear();
  });

  afterAll(() => {
    process.env.ENABLE_SIGNUP_RATELIMIT = prevEnable;
  });

  it('bloqueia apenas o IP que excedeu o limite sem bloquear outros IPs', async () => {
    for (let i = 0; i < MAX_SIGNUP_ATTEMPTS; i++) {
      await checkSignupRateLimit('203.0.113.10');
    }

    await expect(checkSignupRateLimit('203.0.113.10')).rejects.toThrow();
    await expect(checkSignupRateLimit('203.0.113.20')).resolves.toBeUndefined();
  });
});
