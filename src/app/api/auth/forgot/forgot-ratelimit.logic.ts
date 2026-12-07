import { logger } from '@/lib/logger';
import { RateLimitError } from '@/lib/errors';
import { hashIp } from '@/lib/hash-ip';
import { prisma } from '@/lib/prisma';

export const MAX_FORGOT_ATTEMPTS = 3;
export const FORGOT_WINDOW_MINUTES = 60;
export const RETRY_AFTER_SECONDS = 3600;
export const FORGOT_ATTEMPT_SCOPE = 'auth:forgot';

export function isForgotRateLimitEnabled(): boolean {
  if (process.env.DISABLE_FORGOT_RATELIMIT === 'true') return false;
  if (process.env.NODE_ENV === 'test' && process.env.ENABLE_FORGOT_RATELIMIT !== 'true') return false;
  if (process.env.NODE_ENV === 'development' && process.env.ENABLE_FORGOT_RATELIMIT !== 'true') return false;
  return true;
}

function shouldSkipRateLimit(ip: string | null): boolean {
  if (!isForgotRateLimitEnabled() || !ip) return true;
  const isLoopback = ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1' || ip === 'localhost';
  return isLoopback && process.env.ENABLE_FORGOT_RATELIMIT !== 'true';
}

export async function checkForgotRateLimit(ip: string | null): Promise<void> {
  if (shouldSkipRateLimit(ip)) return;
  const ipHash = hashIp(ip);
  if (!ipHash) return;

  const windowStart = new Date(Date.now() - FORGOT_WINDOW_MINUTES * 60 * 1000);
  const recentAttempts = await prisma.loginAttempt
    .count({
      where: {
        ipHash,
        cpf: FORGOT_ATTEMPT_SCOPE,
        createdAt: { gte: windowStart },
      },
    })
    .catch((error: unknown) => {
      logger.warn('[FORGOT RATELIMIT] Falha ao contar tentativas:', error);
      return 0;
    });

  if (recentAttempts >= MAX_FORGOT_ATTEMPTS) {
    logger.warn(`[FORGOT RATELIMIT] IP bloqueado por excesso de tentativas (${recentAttempts}/${MAX_FORGOT_ATTEMPTS})`);
    throw new RateLimitError('auth:forgot', MAX_FORGOT_ATTEMPTS, `${FORGOT_WINDOW_MINUTES}m`, RETRY_AFTER_SECONDS);
  }
}

export async function recordForgotAttempt(ip: string | null): Promise<void> {
  if (shouldSkipRateLimit(ip)) return;
  const ipHash = hashIp(ip);
  if (!ipHash) return;

  await prisma.loginAttempt
    .create({
      data: {
        ipHash,
        cpf: FORGOT_ATTEMPT_SCOPE,
        success: false,
      },
    })
    .catch((error: unknown) => {
      logger.warn('[FORGOT RATELIMIT] Falha ao registrar tentativa:', error);
    });
}
