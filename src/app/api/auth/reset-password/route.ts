import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { createHash } from 'crypto';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { extractClientIp, hashIp } from '@/lib/hash-ip';
import { invalidateActor } from '@/services/accessService';
import { invalidateSessionCache } from '@/lib/session-version.logic';
import { recordAccessEvent } from '@/services/access-event.service';
import { writeAuditLog } from '@/services/audit-log.service';

const ResetSchema = z.object({
  token: z.string().min(10),
  password: z.string().min(8).max(128),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = ResetSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'VALIDATION_ERROR', details: parsed.error.flatten() }, { status: 400 });
    }
    const { token, password } = parsed.data;
    const tokenHash = createHash('sha256').update(token).digest('hex');
    const req = await prisma.passwordResetRequest.findFirst({
      where: { tokenHash, status: 'LINK_ISSUED', tokenExpiresAt: { gt: new Date() } },
    });
    if (!req) {
      return NextResponse.json({ error: 'INVALID_TOKEN' }, { status: 400 });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    await prisma.$transaction([
      prisma.user.update({
        where: { id: req.userId },
        data: {
          passwordHash,
          mustChangePassword: false,
          tempPasswordExpiresAt: null,
          sessionVersion: { increment: 1 },
        },
      }),
      prisma.passwordResetRequest.update({
        where: { id: req.id },
        data: { status: 'DONE', doneAt: new Date(), tokenHash: null, tokenExpiresAt: null },
      }),
    ]);

    invalidateActor(req.userId);
    invalidateSessionCache(req.userId);
    const ipHash = hashIp(extractClientIp(request));
    const userAgent = request.headers.get('user-agent') ?? null;
    await recordAccessEvent({ userId: req.userId, event: 'PASSWORD_CHANGED', method: 'RESET_TOKEN', ipHash, userAgent });
    await recordAccessEvent({ userId: req.userId, event: 'SESSION_REVOKED', reason: 'PASSWORD_RESET', ipHash, userAgent });
    await writeAuditLog({ actorUserId: req.userId, action: 'PASSWORD_CHANGED', resourceType: 'User', resourceId: req.userId, ipHash, userAgent, meta: { method: 'RESET_TOKEN' } }).catch(() => null);
    await writeAuditLog({ actorUserId: req.userId, action: 'SESSION_REVOKED', resourceType: 'User', resourceId: req.userId, ipHash, userAgent, meta: { reason: 'PASSWORD_RESET' } }).catch(() => null);

    const response = NextResponse.json({ message: 'Senha redefinida.' }, { status: 200 });
    const cookieOpts = { path: '/', maxAge: 0, sameSite: 'lax' as const, secure: process.env.NODE_ENV === 'production' };
    response.cookies.set('rkt_access_token', '', { ...cookieOpts, httpOnly: true });
    response.cookies.set('access_token', '', cookieOpts);
    response.cookies.set('user_role', '', cookieOpts);
    return response;
  } catch (error) {
    logger.error('[RESET PASSWORD POST]', error);
    return reportApiError(error);
  }
}
