import { logger } from '@/lib/logger';
import { RateLimitError } from '@/lib/errors';
import { consumeRateLimitBucket } from '@/lib/db-ratelimit.logic';

export const MAX_CHANGE_PASSWORD_ATTEMPTS = 5;
export const CHANGE_PASSWORD_WINDOW_MINUTES = 5;
export const CHANGE_PASSWORD_WINDOW_SECONDS = CHANGE_PASSWORD_WINDOW_MINUTES * 60;

export function isChangePasswordRateLimitEnabled(): boolean {
  if (process.env.DISABLE_CHANGE_PASSWORD_RATELIMIT === 'true') return false;
  if (process.env.NODE_ENV === 'test' && process.env.ENABLE_CHANGE_PASSWORD_RATELIMIT !== 'true') return false;
  if (process.env.NODE_ENV === 'development' && process.env.ENABLE_CHANGE_PASSWORD_RATELIMIT !== 'true') return false;
  return true;
}

/** Limita tentativas de troca de senha por usuário autenticado (fail-open). */
export async function checkChangePasswordRateLimit(userId: string): Promise<void> {
  if (!isChangePasswordRateLimitEnabled()) return;
  let result;
  try {
    result = await consumeRateLimitBucket({
      namespace: 'auth:change-password',
      identifier: userId,
      maxAttempts: MAX_CHANGE_PASSWORD_ATTEMPTS,
      windowSeconds: CHANGE_PASSWORD_WINDOW_SECONDS,
    });
  } catch (error) {
    logger.warn('[CHANGE-PASSWORD RATELIMIT] Falha ao verificar bucket:', error);
    return;
  }
  if (!result.allowed) {
    logger.warn(`[CHANGE-PASSWORD RATELIMIT] Usuário bloqueado (${result.count}/${MAX_CHANGE_PASSWORD_ATTEMPTS})`);
    throw new RateLimitError(
      'auth:change-password',
      MAX_CHANGE_PASSWORD_ATTEMPTS,
      `${CHANGE_PASSWORD_WINDOW_MINUTES}m`,
      result.retryAfter,
    );
  }
}
