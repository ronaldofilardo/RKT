import { logger } from '@/lib/logger';
import { RateLimitError } from '@/lib/errors';

export const MAX_SIGNUP_ATTEMPTS = 5;
export const SIGNUP_WINDOW_MINUTES = 60;
export const RETRY_AFTER_SECONDS = 3600;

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

  const windowStart = new Date(Date.now() - SIGNUP_WINDOW_MINUTES * 60 * 1000);
  const recentAttempts = await import('@/lib/prisma')
    .then((m) => m.prisma.user.count({
      where: {
        createdAt: { gte: windowStart },
      },
    }))
    .catch((error: unknown) => {
      logger.warn('[SIGNUP RATELIMIT] Falha ao contar tentativas:', error);
      return 0;
    });

  if (recentAttempts >= MAX_SIGNUP_ATTEMPTS) {
    logger.warn(`[SIGNUP RATELIMIT] IP ${ip} bloqueado por excesso de tentativas (${recentAttempts}/${MAX_SIGNUP_ATTEMPTS})`);
    throw new RateLimitError('auth:signup', MAX_SIGNUP_ATTEMPTS, `${SIGNUP_WINDOW_MINUTES}m`, RETRY_AFTER_SECONDS);
  }
}