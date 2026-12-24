import {
  checkChangePasswordRateLimit,
  MAX_CHANGE_PASSWORD_ATTEMPTS,
} from '../change-password-ratelimit.logic';
import { consumeRateLimitBucket } from '@/lib/db-ratelimit.logic';
import { RateLimitError } from '@/lib/errors';

jest.mock('@/lib/db-ratelimit.logic', () => ({
  consumeRateLimitBucket: jest.fn(),
}));

describe('checkChangePasswordRateLimit', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env = { ...originalEnv };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('não consulta banco em test sem ENABLE_CHANGE_PASSWORD_RATELIMIT', async () => {
    process.env.NODE_ENV = 'test';
    delete process.env.ENABLE_CHANGE_PASSWORD_RATELIMIT;

    await expect(checkChangePasswordRateLimit('user-1')).resolves.toBeUndefined();
    expect(consumeRateLimitBucket).not.toHaveBeenCalled();
  });

  it('lança RateLimitError (429) ao exceder limite por usuário', async () => {
    process.env.ENABLE_CHANGE_PASSWORD_RATELIMIT = 'true';
    (consumeRateLimitBucket as jest.Mock).mockResolvedValue({
      allowed: false,
      count: MAX_CHANGE_PASSWORD_ATTEMPTS + 1,
      retryAfter: 120,
    });

    const err = await checkChangePasswordRateLimit('user-1').catch((e: unknown) => e);
    expect(err).toBeInstanceOf(RateLimitError);
    expect((err as RateLimitError).retryAfterSeconds).toBe(120);
  });

  it('aplica fail-open em falha do banco', async () => {
    process.env.ENABLE_CHANGE_PASSWORD_RATELIMIT = 'true';
    (consumeRateLimitBucket as jest.Mock).mockRejectedValue(new Error('pg error'));

    await expect(checkChangePasswordRateLimit('user-1')).resolves.toBeUndefined();
  });
});
