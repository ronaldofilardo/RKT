import { logger } from '@/lib/logger';
import { RateLimitError } from '@/lib/errors';
import { hashIdentifier } from '@/lib/hash-ip';
import { consumeRateLimitBucket } from '@/lib/db-ratelimit.logic';

export const MAX_LOGIN_ATTEMPTS = 5;
export const MAX_IDENTIFIER_ATTEMPTS = 15;
export const MAX_LOGIN_BURST_REQUESTS = 30;
export const LOGIN_WINDOW_MINUTES = 5;
export const RETRY_AFTER_SECONDS = LOGIN_WINDOW_MINUTES * 60;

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

function shouldSkipIpLimit(ip: string): boolean {
  const isLoopback = ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1' || ip === 'localhost';
  return isLoopback && process.env.ENABLE_LOGIN_RATELIMIT !== 'true';
}

/** Limite atômico de rajada por IP em `rate_limit_buckets` (tolerante a NAT e fail-open). */
export async function checkLoginIpBurstLimit(ip: string): Promise<void> {
  if (!isLoginRateLimitEnabled() || ip === 'unknown' || shouldSkipIpLimit(ip)) return;
  let result;
  try {
    result = await consumeRateLimitBucket({
      namespace: 'auth:login-ip',
      identifier: ip,
      maxAttempts: MAX_LOGIN_BURST_REQUESTS,
      windowSeconds: RETRY_AFTER_SECONDS,
    });
  } catch (error) {
    logger.warn('[LOGIN RATELIMIT] Falha ao verificar bucket de rajada:', error);
    return;
  }
  if (!result.allowed) {
    logger.warn(`[LOGIN RATELIMIT] Burst bloqueado (ip=${result.count}/${MAX_LOGIN_BURST_REQUESTS})`);
    throw new RateLimitError('auth:login-ip', MAX_LOGIN_BURST_REQUESTS, `${LOGIN_WINDOW_MINUTES}m`, result.retryAfter);
  }
}

async function resolveRetryAfterSeconds(where: Record<string, unknown>, windowMs: number): Promise<number> {
  const prisma = await import('@/lib/prisma').then((m) => m.prisma);
  const findFirst = prisma.loginAttempt?.findFirst;
  if (typeof findFirst !== 'function') return RETRY_AFTER_SECONDS;
  const oldest = await findFirst({ where, orderBy: { createdAt: 'asc' }, select: { createdAt: true } }).catch(() => null);
  if (!oldest?.createdAt) return RETRY_AFTER_SECONDS;
  const remaining = Math.ceil((oldest.createdAt.getTime() + windowMs - Date.now()) / 1000);
  return Math.max(1, Math.min(remaining, RETRY_AFTER_SECONDS));
}

export async function checkLoginRateLimit(ip: string, identifier?: string): Promise<void> {
  if (!isLoginRateLimitEnabled() || shouldSkipIpLimit(ip)) return;
  const ipHash = hashLoginIdentifier(ip);
  const idHash = identifier?.trim() ? hashLoginIdentifier(identifier) : null;
  const windowMs = LOGIN_WINDOW_MINUTES * 60 * 1000;
  const windowStart = new Date(Date.now() - windowMs);
  const prisma = await import('@/lib/prisma').then((m) => m.prisma);
  const countSafe = (where: Record<string, unknown>) =>
    prisma.loginAttempt.count({ where }).catch((error: unknown) => {
      logger.warn('[LOGIN RATELIMIT] Falha ao contar tentativas:', error);
      return 0;
    });
  const ipWhere = { ipHash, success: false, createdAt: { gte: windowStart } };
  const idWhere = idHash ? { cpfHash: idHash, success: false, createdAt: { gte: windowStart } } : null;
  const ipFails = await countSafe(ipWhere);
  const idFails = idWhere ? await countSafe(idWhere) : 0;

  if (ipFails >= MAX_LOGIN_ATTEMPTS || idFails >= MAX_IDENTIFIER_ATTEMPTS) {
    const retryAfter = await resolveRetryAfterSeconds(ipFails >= MAX_LOGIN_ATTEMPTS ? ipWhere : idWhere!, windowMs);
    logger.warn(`[LOGIN RATELIMIT] Bloqueado por excesso de falhas (ip=${ipFails}/${MAX_LOGIN_ATTEMPTS}, id=${idFails}/${MAX_IDENTIFIER_ATTEMPTS})`);
    throw new RateLimitError('auth:login', MAX_LOGIN_ATTEMPTS, `${LOGIN_WINDOW_MINUTES}m`, retryAfter);
  }
  if (ipFails > 2) {
    await new Promise((resolve) => setTimeout(resolve, Math.min((ipFails - 2) * 500, 2000)));
  }
}

export async function recordLoginAttempt(ip: string, identifier: string, success: boolean): Promise<void> {
  if (!isLoginRateLimitEnabled()) return;
  const ipHash = hashLoginIdentifier(ip);
  const cpfHash = hashLoginIdentifier(identifier);
  await import('@/lib/prisma')
    .then((m) => m.prisma.loginAttempt.create({ data: { ipHash, cpfHash, success } }))
    .catch((error: unknown) => {
      logger.warn('[LOGIN RATELIMIT] Falha ao registrar tentativa:', error);
    });
}

