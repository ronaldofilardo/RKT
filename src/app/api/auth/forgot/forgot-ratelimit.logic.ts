import { logger } from '@/lib/logger';
import { RateLimitError } from '@/lib/errors';

export const MAX_FORGOT_ATTEMPTS = 3;
export const FORGOT_WINDOW_MINUTES = 60;
export const RETRY_AFTER_SECONDS = 3600;

export function isForgotRateLimitEnabled(): boolean {
  if (process.env.DISABLE_FORGOT_RATELIMIT === 'true') return false;
  if (process.env.NODE_ENV === 'test' && process.env.ENABLE_FORGOT_RATELIMIT !== 'true') return false;
  if (process.env.NODE_ENV === 'development' && process.env.ENABLE_FORGOT_RATELIMIT !== 'true') return false;
  return true;
}

export async function checkForgotRateLimit(ip: string): Promise<void> {
  if (!isForgotRateLimitEnabled()) return;
  const isLoopback = ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1' || ip === 'localhost';
  if (isLoopback && process.env.ENABLE_FORGOT_RATELIMIT !== 'true') return;

  const windowStart = new Date(Date.now() - FORGOT_WINDOW_MINUTES * 60 * 1000);
  const recentAttempts = await import('@/lib/prisma')
    .then((m) => m.prisma.loginAttempt.count({
      where: {
        ip,
        createdAt: { gte: windowStart },
      },
    }))
    .catch((error: unknown) => {
      logger.warn('[FORGOT RATELIMIT] Falha ao contar tentativas:', error);
      return 0;
    });

  if (recentAttempts >= MAX_FORGOT_ATTEMPTS) {
    logger.warn(`[FORGOT RATELIMIT] IP ${ip} bloqueado por excesso de tentativas (${recentAttempts}/${MAX_FORGOT_ATTEMPTS})`);
    throw new RateLimitError('auth:forgot', MAX_FORGOT_ATTEMPTS, `${FORGOT_WINDOW_MINUTES}m`, RETRY_AFTER_SECONDS);
  }
}