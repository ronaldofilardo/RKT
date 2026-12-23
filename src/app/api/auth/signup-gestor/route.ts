import { NextRequest, NextResponse } from 'next/server';
import { logger } from '@/lib/logger';
import { reportApiError, validatedRequest } from '@/lib/api.logic';
import { GestorSignupSchema } from '@/lib/validators/gestor-signup.schema';
import { checkRateLimit } from '../signup-gestor-logic';
import { createGestorClub } from '../signup-gestor-service';
import { issueSignupSession } from '../signup/signup-session.logic';
import { extractClientIp, hashIp } from '@/lib/hash-ip';

export async function POST(request: NextRequest) {
  try {
    const ip = extractClientIp(request) ?? 'unknown';
    const rateLimit = await checkRateLimit(ip);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: 'RATE_LIMIT', message: `Muitas tentativas. Tente novamente em ${rateLimit.retryAfter}s` },
        { status: 429 },
      );
    }

    const body = await validatedRequest(request, GestorSignupSchema);
    const result = await createGestorClub({
      ...body,
      sameAsLegalRep: body.sameAsLegalRep ?? false,
      ipHash: hashIp(extractClientIp(request)),
      userAgent: request.headers.get('user-agent') ?? null,
    });

    if ('error' in result) {
      return NextResponse.json({ error: result.error, message: result.message }, { status: result.status as number });
    }

    const response = NextResponse.json({
      message: 'Clube cadastrado com sucesso. Você pode gerenciar membros e confirmar informações no painel de gestor.',
      clubId: result.clubId,
      slug: result.slug,
      status: result.status,
      redirect: '/clube/gestor',
    }, { status: 201 });
    await issueSignupSession(response, {
      userId: result.userId,
      sessionVersion: result.sessionVersion,
      membershipKind: 'GESTOR',
      contextId: result.clubId,
      activeArea: 'GESTOR',
      activeCtId: result.clubId,
    });
    return response;
  } catch (error) {
    logger.error('[SIGNUP-GESTOR POST]', error);
    return reportApiError(error);
  }
}
