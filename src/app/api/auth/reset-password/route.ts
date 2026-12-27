import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { createHash } from 'crypto';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { RateLimitError } from '@/lib/errors';
import { extractClientIp, hashIp } from '@/lib/hash-ip';
import { invalidateActor } from '@/services/accessService';
import { invalidateSessionCache } from '@/lib/session-version.logic';
import { recordAccessEvent } from '@/services/access-event.service';
import { writeAuditLog } from '@/services/audit-log.service';
import { recordLayer1TermsAcceptance } from '@/services/terms-layer1.service';
import { checkResetRateLimit, recordResetAttempt } from './reset-ratelimit.logic';

const ResetSchema = z.object({
  token: z.string().min(10),
  password: z.string().min(8).max(128),
  acceptTerms: z.boolean().optional(),
});

function clearAuthCookies(res: NextResponse): NextResponse {
  const opts = { path: '/', maxAge: 0, sameSite: 'lax' as const, secure: process.env.NODE_ENV === 'production' };
  res.cookies.set('rkt_access_token', '', { ...opts, httpOnly: true });
  res.cookies.set('access_token', '', opts);
  res.cookies.set('user_role', '', opts);
  return res;
}

export async function POST(request: NextRequest) {
  const clientIp = extractClientIp(request);
  try {
    await checkResetRateLimit(clientIp);
  } catch (error) {
    if (error instanceof RateLimitError) {
      return NextResponse.json({ error: 'RATE_LIMIT', message: error.message }, { status: 429 });
    }
    throw error;
  }
  await recordResetAttempt(clientIp);

  try {
    const parsed = ResetSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: 'VALIDATION_ERROR', details: parsed.error.flatten() }, { status: 400 });
    }
    const { token, password } = parsed.data;
    const tokenHash = createHash('sha256').update(token).digest('hex');
    const req = await prisma.passwordResetRequest.findFirst({
      where: { tokenHash, status: 'LINK_ISSUED', tokenExpiresAt: { gt: new Date() } },
      select: { id: true, userId: true, user: { select: { mustChangePassword: true } } },
    });
    if (!req) return NextResponse.json({ error: 'INVALID_TOKEN' }, { status: 400 });
    if (req.user?.mustChangePassword && parsed.data.acceptTerms !== true) {
      return NextResponse.json(
        { error: 'TERMS_REQUIRED', message: 'É obrigatório aceitar os Termos de Uso e a Política de Privacidade no primeiro acesso.' },
        { status: 400 },
      );
    }

    const ipHash = hashIp(clientIp);
    const userAgent = request.headers.get('user-agent') ?? null;
    const passwordHash = await bcrypt.hash(password, 12);
    const applied = await prisma.$transaction(async (tx) => {
      const now = new Date();
      const claimed = await tx.passwordResetRequest.updateMany({
        where: { id: req.id, tokenHash, status: 'LINK_ISSUED', tokenExpiresAt: { gt: now } },
        data: { status: 'DONE', doneAt: now, tokenHash: null, tokenExpiresAt: null },
      });
      if (claimed.count !== 1) return false;
      await tx.passwordResetRequest.updateMany({
        where: { userId: req.userId, id: { not: req.id }, status: { in: ['PENDING', 'LINK_ISSUED'] } },
        data: { status: 'REJECTED', tokenHash: null, tokenExpiresAt: null },
      });
      if (parsed.data.acceptTerms === true) {
        await recordLayer1TermsAcceptance({ userId: req.userId, origin: 'INVITE', ipHash, userAgent }, tx);
      }
      await tx.user.update({
        where: { id: req.userId },
        data: { passwordHash, mustChangePassword: false, tempPasswordExpiresAt: null, sessionVersion: { increment: 1 } },
      });
      return true;
    });
    if (!applied) return NextResponse.json({ error: 'INVALID_TOKEN' }, { status: 400 });

    invalidateActor(req.userId);
    invalidateSessionCache(req.userId);
    await recordAccessEvent({ userId: req.userId, event: 'PASSWORD_CHANGED', method: 'RESET_TOKEN', ipHash, userAgent });
    await recordAccessEvent({ userId: req.userId, event: 'SESSION_REVOKED', reason: 'PASSWORD_RESET', ipHash, userAgent });
    await writeAuditLog({ actorUserId: req.userId, action: 'PASSWORD_CHANGED', resourceType: 'User', resourceId: req.userId, ipHash, userAgent, meta: { method: 'RESET_TOKEN' } }).catch(() => null);
    await writeAuditLog({ actorUserId: req.userId, action: 'SESSION_REVOKED', resourceType: 'User', resourceId: req.userId, ipHash, userAgent, meta: { reason: 'PASSWORD_RESET' } }).catch(() => null);

    return clearAuthCookies(NextResponse.json({ message: 'Senha redefinida.' }, { status: 200 }));
  } catch (error) {
    logger.error('[RESET PASSWORD POST]', error);
    return reportApiError(error);
  }
}
