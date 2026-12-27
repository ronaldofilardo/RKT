import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { getAccessUserFromRequest } from '@/lib/auth-credentials.logic';
import { invalidateActor } from '@/services/accessService';
import { invalidateSessionCache } from '@/lib/session-version.logic';
import { extractClientIp, hashIp } from '@/lib/hash-ip';
import { recordAccessEvent } from '@/services/access-event.service';
import { writeAuditLog } from '@/services/audit-log.service';
import { recordLayer1TermsAcceptance } from '@/services/terms-layer1.service';
import { checkChangePasswordRateLimit } from './change-password-ratelimit.logic';

const ChangePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Senha atual é obrigatória'),
  newPassword: z.string().min(8, 'Nova senha deve ter pelo menos 8 caracteres'),
  acceptTerms: z.boolean().optional(),
});

function clearAuthCookies(res: NextResponse): NextResponse {
  const opts = { path: '/', maxAge: 0, sameSite: 'lax' as const, secure: process.env.NODE_ENV === 'production' };
  res.cookies.set('rkt_access_token', '', { ...opts, httpOnly: true });
  res.cookies.set('access_token', '', opts);
  res.cookies.set('user_role', '', opts);
  return res;
}

function buildFieldErrorMap(issues: z.ZodIssue[]): Record<string, string> {
  const fieldMap: Record<string, string> = {};
  for (const err of issues) {
    const p = err.path.join('.');
    if (p && !fieldMap[p]) fieldMap[p] = err.message;
  }
  return fieldMap;
}

function isTempPasswordExpired(dbUser: { mustChangePassword: boolean; tempPasswordExpiresAt: Date | null }): boolean {
  return Boolean(dbUser.mustChangePassword && dbUser.tempPasswordExpiresAt && new Date() > dbUser.tempPasswordExpiresAt);
}

async function auditPasswordChanged(userId: string, ipHash: string | null, userAgent: string | null) {
  await recordAccessEvent({ userId, event: 'PASSWORD_CHANGED', method: 'SELF_CHANGE', ipHash, userAgent });
  await recordAccessEvent({ userId, event: 'SESSION_REVOKED', reason: 'PASSWORD_CHANGED', ipHash, userAgent });
  await writeAuditLog({ actorUserId: userId, action: 'PASSWORD_CHANGED', resourceType: 'User', resourceId: userId, ipHash, userAgent }).catch(() => null);
  await writeAuditLog({ actorUserId: userId, action: 'SESSION_REVOKED', resourceType: 'User', resourceId: userId, ipHash, userAgent, meta: { reason: 'PASSWORD_CHANGED' } }).catch(() => null);
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAccessUserFromRequest(request);
    if (!user) return NextResponse.json({ error: 'UNAUTHORIZED', message: 'Token de acesso requerido' }, { status: 401 });
    await checkChangePasswordRateLimit(user.id);

    const parsed = ChangePasswordSchema.safeParse(await request.json());
    if (!parsed.success) {
      const firstErr = parsed.error.issues[0]?.message || 'Dados inválidos';
      return NextResponse.json({ error: 'VALIDATION_ERROR', message: firstErr, fields: buildFieldErrorMap(parsed.error.issues), details: parsed.error.flatten() }, { status: 400 });
    }

    const { currentPassword, newPassword, acceptTerms } = parsed.data;
    const dbUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: { id: true, passwordHash: true, mustChangePassword: true, tempPasswordExpiresAt: true },
    });
    if (!dbUser) return NextResponse.json({ error: 'NOT_FOUND', message: 'Usuário não encontrado' }, { status: 404 });

    if (!(await bcrypt.compare(currentPassword, dbUser.passwordHash))) {
      return NextResponse.json({ error: 'INVALID_PASSWORD', message: 'Senha atual inválida' }, { status: 401 });
    }
    if (isTempPasswordExpired(dbUser)) {
      return clearAuthCookies(NextResponse.json({ error: 'EXPIRED', message: 'Senha provisória expirada. Solicite um novo link de acesso.' }, { status: 403 }));
    }
    if (dbUser.mustChangePassword && acceptTerms !== true) {
      return NextResponse.json({ error: 'TERMS_REQUIRED', message: 'É obrigatório aceitar os Termos de Uso e a Política de Privacidade no primeiro acesso.' }, { status: 400 });
    }

    const ipHash = hashIp(extractClientIp(request));
    const userAgent = request.headers.get('user-agent') ?? null;
    if (acceptTerms === true) await recordLayer1TermsAcceptance({ userId: user.id, origin: 'INVITE', ipHash, userAgent });

    const passwordHash = await bcrypt.hash(newPassword, 12);
    await prisma.$transaction([
      prisma.user.update({ where: { id: user.id }, data: { passwordHash, mustChangePassword: false, tempPasswordExpiresAt: null, sessionVersion: { increment: 1 } } }),
      prisma.passwordResetRequest.updateMany({ where: { userId: user.id, status: { in: ['PENDING', 'LINK_ISSUED'] } }, data: { status: 'REJECTED', tokenHash: null, tokenExpiresAt: null } }),
    ]);

    invalidateActor(user.id);
    invalidateSessionCache(user.id);
    await auditPasswordChanged(user.id, ipHash, userAgent);
    return clearAuthCookies(NextResponse.json({ message: 'Senha alterada com sucesso.' }, { status: 200 }));
  } catch (error) {
    logger.error('[CHANGE-PASSWORD POST]', error);
    return reportApiError(error);
  }
}
