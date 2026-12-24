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
import { checkChangePasswordRateLimit } from './change-password-ratelimit.logic';

const ChangePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Senha atual é obrigatória'),
  newPassword: z.string().min(8, 'Nova senha deve ter pelo menos 8 caracteres'),
});

function clearAuthCookies(res: NextResponse): NextResponse {
  const opts = { path: '/', maxAge: 0, sameSite: 'lax' as const, secure: process.env.NODE_ENV === 'production' };
  res.cookies.set('rkt_access_token', '', { ...opts, httpOnly: true });
  res.cookies.set('access_token', '', opts);
  res.cookies.set('user_role', '', opts);
  return res;
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAccessUserFromRequest(request);
    if (!user) return NextResponse.json({ error: 'UNAUTHORIZED', message: 'Token de acesso requerido' }, { status: 401 });
    await checkChangePasswordRateLimit(user.id);

    const parsed = ChangePasswordSchema.safeParse(await request.json());
    if (!parsed.success) {
      const firstErr = parsed.error.issues[0]?.message || 'Dados inválidos';
      const fieldMap: Record<string, string> = {};
      for (const err of parsed.error.issues) {
        const p = err.path.join('.');
        if (p && !fieldMap[p]) fieldMap[p] = err.message;
      }
      return NextResponse.json({ error: 'VALIDATION_ERROR', message: firstErr, fields: fieldMap, details: parsed.error.flatten() }, { status: 400 });
    }

    const { currentPassword, newPassword } = parsed.data;
    const dbUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: { id: true, passwordHash: true, mustChangePassword: true, tempPasswordExpiresAt: true },
    });
    if (!dbUser) return NextResponse.json({ error: 'NOT_FOUND', message: 'Usuário não encontrado' }, { status: 404 });

    const validPassword = await bcrypt.compare(currentPassword, dbUser.passwordHash);
    if (!validPassword) return NextResponse.json({ error: 'INVALID_PASSWORD', message: 'Senha atual inválida' }, { status: 401 });

    if (dbUser.mustChangePassword && dbUser.tempPasswordExpiresAt && new Date() > dbUser.tempPasswordExpiresAt) {
      return clearAuthCookies(NextResponse.json({ error: 'EXPIRED', message: 'Senha provisória expirada. Solicite um novo link de acesso.' }, { status: 403 }));
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);
    await prisma.$transaction([
      prisma.user.update({
        where: { id: user.id },
        data: { passwordHash, mustChangePassword: false, tempPasswordExpiresAt: null, sessionVersion: { increment: 1 } },
      }),
      prisma.passwordResetRequest.updateMany({
        where: { userId: user.id, status: { in: ['PENDING', 'LINK_ISSUED'] } },
        data: { status: 'REJECTED', tokenHash: null, tokenExpiresAt: null },
      }),
    ]);

    invalidateActor(user.id);
    invalidateSessionCache(user.id);
    const ipHash = hashIp(extractClientIp(request));
    const userAgent = request.headers.get('user-agent') ?? null;
    await recordAccessEvent({ userId: user.id, event: 'PASSWORD_CHANGED', method: 'SELF_CHANGE', ipHash, userAgent });
    await recordAccessEvent({ userId: user.id, event: 'SESSION_REVOKED', reason: 'PASSWORD_CHANGED', ipHash, userAgent });
    await writeAuditLog({ actorUserId: user.id, action: 'PASSWORD_CHANGED', resourceType: 'User', resourceId: user.id, ipHash, userAgent }).catch(() => null);
    await writeAuditLog({ actorUserId: user.id, action: 'SESSION_REVOKED', resourceType: 'User', resourceId: user.id, ipHash, userAgent, meta: { reason: 'PASSWORD_CHANGED' } }).catch(() => null);

    return clearAuthCookies(NextResponse.json({ message: 'Senha alterada com sucesso.' }, { status: 200 }));
  } catch (error) {
    logger.error('[CHANGE-PASSWORD POST]', error);
    return reportApiError(error);
  }
}
