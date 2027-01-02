import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { reportApiError, validatedRequest } from '@/lib/api.logic';
import { withAccessHandler } from '@/lib/access-handler';
import { ApiError } from '@/lib/errors';
import { flexibleIdValidator } from '@/schemas/common';
import { logger } from '@/lib/logger';
import { getGestorCtId, denyGestor } from '../../../_logic';
import { assertCtWritable } from '@/services/ct-billing-guard';
import { buildAssignTargetScope, isPrivateOrCircleMatch } from './match-assign-scope.logic';
import { loadMatchAssignableGuardians } from './match-assign-guardians.logic';
import { assertCanAssignTarget, executeGestorMatchAssignPost, loadMatchForAssign } from './match-assign-post.logic';

const ParamsSchema = z.object({ id: flexibleIdValidator });

const BodySchema = z.object({
  coachUserId: z.string().optional(),
  coachUserIds: z.array(z.string()).optional(),
}).refine((data) => Boolean(data.coachUserId || (data.coachUserIds && data.coachUserIds.length > 0)), {
  message: 'coachUserId ou coachUserIds é obrigatório',
});

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const parsedParams = ParamsSchema.safeParse(await params);
  if (!parsedParams.success) {
    return NextResponse.json({ error: 'VALIDATION_ERROR', message: 'ID de partida inválido' }, { status: 400 });
  }
  const ctId = await getGestorCtId(request);
  if (!ctId) return denyGestor('Gestor não encontrado');

  return withAccessHandler(request, 'platform:memberships:manage', () => ({ ctId }), async ({ actor }) => {
    try {
      const match = await loadMatchForAssign(parsedParams.data.id);
      const targetScope = buildAssignTargetScope(match);
      await assertCanAssignTarget(targetScope, ctId, actor.userId);
      if (!isPrivateOrCircleMatch(targetScope)) return NextResponse.json({ guardians: [] });
      const guardians = await loadMatchAssignableGuardians(targetScope.participantPlayerIds ?? [], ctId);
      return NextResponse.json({ guardians });
    } catch (error) {
      logger.error('[GESTOR MATCH ASSIGN GET]', error);
      return reportApiError(error);
    }
  });
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const parsedParams = ParamsSchema.safeParse(await params);
  if (!parsedParams.success) {
    return NextResponse.json({ error: 'VALIDATION_ERROR', message: 'ID de partida inválido', details: parsedParams.error.flatten() }, { status: 400 });
  }
  const ctId = await getGestorCtId(request);
  if (!ctId) return denyGestor('Gestor não encontrado');

  return withAccessHandler(request, 'platform:memberships:manage', () => ({ ctId }), async ({ user, actor }) => {
    try {
      const blocked = await assertCtWritable(ctId);
      if (blocked) return blocked;

      const body = await validatedRequest(request, BodySchema);
      const targetCoachIds = body.coachUserIds && body.coachUserIds.length > 0
        ? Array.from(new Set(body.coachUserIds.filter(Boolean)))
        : (body.coachUserId ? [body.coachUserId] : []);
      if (targetCoachIds.length === 0) {
        throw new ApiError('BAD_REQUEST', { message: 'Nenhum treinador informado' }, 400);
      }

      const actorName = (user as { name?: string })?.name || 'Gestor';
      const result = await executeGestorMatchAssignPost({
        matchId: parsedParams.data.id, ctId, targetCoachIds, actorUserId: actor.userId, actorName,
      });
      return NextResponse.json(result);
    } catch (error) {
      logger.error('[GESTOR MATCH ASSIGN POST]', error);
      return reportApiError(error);
    }
  });
}
