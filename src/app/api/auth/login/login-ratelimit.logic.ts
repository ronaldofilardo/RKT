import { logger } from '@/lib/logger';
import { RateLimitError } from '@/lib/errors';
import { hashIdentifier } from '@/lib/hash-ip';

export const MAX_LOGIN_ATTEMPTS = 5;
export const MAX_IDENTIFIER_ATTEMPTS = 15;
export const LOGIN_WINDOW_MINUTES = 5;
export const RETRY_AFTER_SECONDS = 300;

/** Gera hash HMAC-SHA256 para IP ou identificador de login sem armazenar PII em texto puro (LGPD). */
export function hashLoginIdentifier(value: string): string {
  return hashIdentifier(value);
}

export function isLoginRateLimitEnabled(): boolean {
  if (process.env.DISABLE_LOGIN_RATELIMIT === 'true') return false;
  if (process.env.NODE_ENV === 'test' && process.env.ENABLE_LOGIN_RATELIMIT !== 'true') return false;
  if (process.env.NODE_ENV === 'development' && process.env.ENABLE_LOGIN_RATELIMIT !== 'true') return false;
  return true;
}

export async function checkLoginRateLimit(ip: string, identifier?: string): Promise<void> {
  if (!isLoginRateLimitEnabled()) return;
  const isLoopback = ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1' || ip === 'localhost';
  if (isLoopback && process.env.ENABLE_LOGIN_RATELIMIT !== 'true') return;

  const ipHash = hashLoginIdentifier(ip);
  const idHash = identifier?.trim() ? hashLoginIdentifier(identifier) : null;
  const windowStart = new Date(Date.now() - LOGIN_WINDOW_MINUTES * 60 * 1000);
  const prisma = await import('@/lib/prisma').then((m) => m.prisma);
  const countSafe = (where: Record<string, unknown>) =>
    prisma.loginAttempt.count({ where }).catch((error: unknown) => {
      logger.warn('[LOGIN RATELIMIT] Falha ao contar tentativas:', error);
      return 0;
    });
  const ipFails = await countSafe({ ipHash, success: false, createdAt: { gte: windowStart } });
  const idFails = idHash ? await countSafe({ cpfHash: idHash, success: false, createdAt: { gte: windowStart } }) : 0;

  if (ipFails >= MAX_LOGIN_ATTEMPTS || idFails >= MAX_IDENTIFIER_ATTEMPTS) {
    logger.warn(`[LOGIN RATELIMIT] Bloqueado por excesso de falhas (ip=${ipFails}/${MAX_LOGIN_ATTEMPTS}, id=${idFails}/${MAX_IDENTIFIER_ATTEMPTS})`);
    throw new RateLimitError('auth:login', MAX_LOGIN_ATTEMPTS, `${LOGIN_WINDOW_MINUTES}m`, RETRY_AFTER_SECONDS);
  }

  const recentFails = ipFails;

  if (recentFails > 2) {
    const delayMs = Math.min((recentFails - 2) * 500, 2000);
    await new Promise((resolve) => setTimeout(resolve, delayMs));
  }
}

export async function recordLoginAttempt(ip: string, identifier: string, success: boolean): Promise<void> {
  if (!isLoginRateLimitEnabled()) return;
  const ipHash = hashLoginIdentifier(ip);
  const cpfHash = hashLoginIdentifier(identifier);
  await import('@/lib/prisma')
    .then((m) => m.prisma.loginAttempt.create({
      data: { ipHash, cpfHash, success },
    }))
    .catch((error: unknown) => {
      logger.warn('[LOGIN RATELIMIT] Falha ao registrar tentativa:', error);
    });
}

