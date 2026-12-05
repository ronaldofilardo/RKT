import { logger } from '@/lib/logger';
import { extractClientIp, hashIdentifier, hashIp } from '@/lib/hash-ip';
import { writeAuditLog } from '@/services/audit-log.service';

/**
 * Registra evento de login do usuário para auditoria parental e segurança (ECA Digital).
 */
export async function recordUserLoginAudit(userId: string, req: Request): Promise<void> {
  try {
    const userAgent = req.headers.get('user-agent') ?? 'unknown';
    const ipHash = hashIp(extractClientIp(req));
    await writeAuditLog({
      actorUserId: userId,
      action: 'USER_LOGIN',
      resourceType: 'User',
      resourceId: userId,
      ipHash,
      userAgent,
      meta: { userAgent },
    });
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
    await writeAuditLog({
      actorUserId: null,
      action: 'LOGIN_FAILED',
      resourceType: 'User',
      resourceId: null,
      ipHash,
      userAgent,
      meta: { reason, identifierHash, userAgent },
    });
  } catch (err) {
    logger.warn('[LOGIN FAILED AUDIT] Falha ao registrar log de tentativa:', err);
  }
}
