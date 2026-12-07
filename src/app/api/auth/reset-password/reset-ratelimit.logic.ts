import { logger } from '@/lib/logger';
import { RateLimitError } from '@/lib/errors';
import { hashIp } from '@/lib/hash-ip';
import { prisma } from '@/lib/prisma';

export const MAX_RESET_ATTEMPTS = 10;
export const RESET_WINDOW_MINUTES = 15;
export const RESET_RETRY_AFTER_SECONDS = 900;
export const RESET_ATTEMPT_SCOPE = 'auth:reset-password';

export function isResetRateLimitEnabled(): boolean {
  if (process.env.DISABLE_RESET_RATELIMIT === 'true') return false;
  if (process.env.NODE_ENV === 'test' && process.env.ENABLE_RESET_RATELIMIT !== 'true') return false;
  if (process.env.NODE_ENV === 'development' && process.env.ENABLE_RESET_RATELIMIT !== 'true') return false;
  return true;
}

function shouldSkipRateLimit(ip: string | null): boolean {
  if (!isResetRateLimitEnabled() || !ip) return true;
  const isLoopback = ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1' || ip === 'localhost';
  return isLoopback && process.env.ENABLE_RESET_RATELIMIT !== 'true';
}

export async function checkResetRateLimit(ip: string | null): Promise<void> {
  if (shouldSkipRateLimit(ip)) return;
  const ipHash = hashIp(ip);
  if (!ipHash) return;

  const windowStart = new Date(Date.now() - RESET_WINDOW_MINUTES * 60 * 1000);
  const recentAttempts = await prisma.loginAttempt
    .count({
      where: {
        ipHash,
        cpf: RESET_ATTEMPT_SCOPE,
        createdAt: { gte: windowStart },
      },
    })
    .catch((error: unknown) => {
      logger.warn('[RESET RATELIMIT] Falha ao contar tentativas:', error);
      return 0;
    });

  if (recentAttempts >= MAX_RESET_ATTEMPTS) {
    logger.warn(`[RESET RATELIMIT] IP bloqueado por excesso de tentativas (${recentAttempts}/${MAX_RESET_ATTEMPTS})`);
    throw new RateLimitError('auth:reset-password', MAX_RESET_ATTEMPTS, `${RESET_WINDOW_MINUTES}m`, RESET_RETRY_AFTER_SECONDS);
  }
}

export async function recordResetAttempt(ip: string | null): Promise<void> {
  if (shouldSkipRateLimit(ip)) return;
  const ipHash = hashIp(ip);
  if (!ipHash) return;

  await prisma.loginAttempt
    .create({
      data: {
        ipHash,
        cpf: RESET_ATTEMPT_SCOPE,
        success: false,
      },
    })
    .catch((error: unknown) => {
      logger.warn('[RESET RATELIMIT] Falha ao registrar tentativa:', error);
    });
}
