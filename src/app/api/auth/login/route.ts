import { NextRequest, NextResponse } from 'next/server';
import { LoginPayloadSchema } from '@/schemas/contracts';
import { validatedRequest, reportApiError } from '@/lib/api.logic';
import * as authModule from './authenticate';
import { logger } from '@/lib/logger';
import { checkLoginIpBurstLimit, checkLoginRateLimit, recordLoginAttempt } from './login-ratelimit.logic';
import { recordLoginFailedAudit } from './login-audit.logic';
import { extractClientIp } from '@/lib/hash-ip';
import { finalizeLoginSession } from './login-post-session.logic';

async function authenticateCredentials(identifier: string, password: string): Promise<{ user: any | null; reason: string }> {
  const authRes = typeof (authModule as any).authenticateUserDetailed === 'function'
    ? await (authModule as any).authenticateUserDetailed(identifier, password)
    : await authModule.authenticateUser(identifier, password);
  const isFailure = !authRes || ('success' in authRes && !authRes.success);
  const user = authRes && 'user' in authRes ? authRes.user : (!isFailure ? authRes : null);
  const reason = authRes && 'reason' in authRes ? authRes.reason : 'UNAUTHORIZED';
  return { user, reason };
}

export async function POST(request: NextRequest) {
  try {
    const ip = extractClientIp(request) ?? 'unknown';
    await checkLoginIpBurstLimit(ip);
    const payload = await validatedRequest(request, LoginPayloadSchema);
    const identifier = (payload.identifier || payload.email || '').trim();
    await checkLoginRateLimit(ip, identifier);

    const { user, reason } = await authenticateCredentials(identifier, payload.password);
    await recordLoginAttempt(ip, identifier, !!user);

    if (!user) {
      logger.warn('[LOGIN POST] credenciais inválidas:', reason);
      await recordLoginFailedAudit(identifier, reason, request);
      return NextResponse.json(
        { error: 'UNAUTHORIZED', code: 'INVALID_CREDENTIALS', message: 'E-mail, CPF ou senha inválidos.' },
        { status: 401 },
      );
    }

    return finalizeLoginSession({ request, user, requestedContextId: payload.contextId ?? null });
  } catch (error) {
    logger.error('[LOGIN POST]', error);
    return reportApiError(error);
  }
}
