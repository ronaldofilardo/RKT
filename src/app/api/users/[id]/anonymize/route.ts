import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { flexibleIdValidator } from '@/schemas/common';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { getAccessUserFromRequest } from '@/lib/auth-credentials.logic';
import { getActor, bumpSessionVersion } from '@/services/accessService';
import { writeAuditLog } from '@/services/audit-log.service';
import { anonymizeUserAndPlayer } from '@/core/access/user-anonymize.logic';
import { canManageTargetUser } from '../user-target-guard.logic';
import { checkSelfAnonymizeAllowed } from './self-anonymize-guard.logic';

const ParamsSchema = z.object({ id: flexibleIdValidator });

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const parsedParams = ParamsSchema.safeParse(await params);
  if (!parsedParams.success) {
    return NextResponse.json({ error: 'VALIDATION_ERROR', message: 'ID de usuário inválido', details: parsedParams.error.flatten() }, { status: 400 });
  }
  const { id } = parsedParams.data;
  try {
    const user = await getAccessUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'FORBIDDEN', message: 'Token de acesso requerido' }, { status: 401 });
    }

    const isSelf = user.id === id;
    if (isSelf) {
      const blocked = await checkSelfAnonymizeAllowed(id);
      if (blocked) return blocked;
      return NextResponse.json(
        {
          error: 'USE_CLOSURE_REQUEST',
          message: 'Use o fluxo de encerramento com carência de 7 dias (/api/users/[id]/closure-request).',
        },
        { status: 409 },
      );
    } else {
      const actor = await getActor(user.id);
      if (!actor || !(await canManageTargetUser(actor, id))) {
        return NextResponse.json({ error: 'FORBIDDEN', message: 'Sem permissão para anonimizar este usuário' }, { status: 403 });
      }
    }

    const result = await anonymizeUserAndPlayer(id);
    await bumpSessionVersion(id);

    await writeAuditLog({
      actorUserId: user.id,
      action: 'USER_ANONYMIZED',
      resourceType: 'User',
      resourceId: id,
      meta: { playerId: result.playerId ?? null },
    });

    const response = NextResponse.json({ id: result.userId, message: 'Conta anonimizada com sucesso.' }, { status: 200 });
    if (isSelf) {
      const opts = { path: '/', maxAge: 0, sameSite: 'lax' as const, secure: process.env.NODE_ENV === 'production' };
      response.cookies.set('rkt_access_token', '', { ...opts, httpOnly: true });
      response.cookies.set('access_token', '', opts);
      response.cookies.set('user_role', '', opts);
    }
    return response;
  } catch (error) {
    logger.error('[USER ANONYMIZE POST]', error);
    return reportApiError(error);
  }
}
