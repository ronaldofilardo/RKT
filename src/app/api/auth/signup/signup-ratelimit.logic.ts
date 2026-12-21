import { logger } from '@/lib/logger';
import { RateLimitError } from '@/lib/errors';
import { consumeRateLimitBucket } from '@/lib/db-ratelimit.logic';

export const MAX_SIGNUP_ATTEMPTS = 5;
export const SIGNUP_WINDOW_MINUTES = 60;
export const RETRY_AFTER_SECONDS = SIGNUP_WINDOW_MINUTES * 60;

export function isSignupRateLimitEnabled(): boolean {
  if (process.env.DISABLE_SIGNUP_RATELIMIT === 'true') return false;
  if (process.env.NODE_ENV === 'test' && process.env.ENABLE_SIGNUP_RATELIMIT !== 'true') return false;
  if (process.env.NODE_ENV === 'development' && process.env.ENABLE_SIGNUP_RATELIMIT !== 'true') return false;
  return true;
}

export async function checkSignupRateLimit(ip: string): Promise<void> {
  if (!isSignupRateLimitEnabled()) return;
  const isLoopback = ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1' || ip === 'localhost';
  if (isLoopback && process.env.ENABLE_SIGNUP_RATELIMIT !== 'true') return;

  const result = await consumeRateLimitBucket({
    namespace: 'auth:signup',
    identifier: ip,
    maxAttempts: MAX_SIGNUP_ATTEMPTS,
    windowSeconds: RETRY_AFTER_SECONDS,
  });

  if (!result.allowed) {
    logger.warn(`[SIGNUP RATELIMIT] IP bloqueado por excesso de tentativas (${result.count}/${MAX_SIGNUP_ATTEMPTS})`);
    throw new RateLimitError('auth:signup', MAX_SIGNUP_ATTEMPTS, `${SIGNUP_WINDOW_MINUTES}m`, result.retryAfter);
  }
}
