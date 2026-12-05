import { logger } from '@/lib/logger';
import { extractClientIp, hashIdentifier, hashIp } from '@/lib/hash-ip';
import { writeAuditLog } from '@/services/audit-log.service';
import { recordAccessEvent } from '@/services/access-event.service';

export interface LoginAuditContext {
  profile?: string | null;
  ctId?: string | null;
}

/**
 * Registra evento de login do usuário para auditoria parental e trilha de acesso.
 */
export async function recordUserLoginAudit(
  userId: string,
  req: Request,
  context?: LoginAuditContext,
): Promise<void> {
  try {
    const userAgent = req.headers.get('user-agent') ?? 'unknown';
    const ipHash = hashIp(extractClientIp(req));
    const profile = context?.profile ?? null;
    const ctId = context?.ctId ?? null;

    await Promise.all([
      writeAuditLog({
        actorUserId: userId,
        actorProfile: profile,
        actorCtId: ctId,
        action: 'USER_LOGIN',
        resourceType: 'User',
        resourceId: userId,
        ctId,
        ipHash,
        userAgent,
        meta: { userAgent },
      }),
      recordAccessEvent({
        userId,
        profile,
        ctId,
        event: 'LOGIN_OK',
        method: 'PASSWORD',
        ipHash,
        userAgent,
      }),
    ]);
  } catch (err) {
    logger.warn('[LOGIN AUDIT] Falha ao registrar log de login:', err);
  }
}

/**
 * Registra tentativa falha de login sem armazenar PII em texto puro (LGPD).
 */
export async function recordLoginFailedAudit(
  identifier: string,
  reason: string,
  req: Request,
): Promise<void> {
  try {
    const userAgent = req.headers.get('user-agent') ?? 'unknown';
    const ipHash = hashIp(extractClientIp(req));
    const identifierHash = hashIdentifier(identifier);

    await Promise.all([
      writeAuditLog({
        actorUserId: null,
        action: 'LOGIN_FAILED',
        resourceType: 'User',
        resourceId: null,
        ipHash,
        userAgent,
        meta: { reason, identifierHash, userAgent },
      }),
      recordAccessEvent({
        identifierHash,
        event: 'LOGIN_FAIL',
        reason,
        method: 'PASSWORD',
        ipHash,
        userAgent,
      }),
    ]);
  } catch (err) {
    logger.warn('[LOGIN FAILED AUDIT] Falha ao registrar log de tentativa:', err);
  }
}
