import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { logger } from '@/lib/logger';
import { withAccessHandler } from '@/lib/access-handler';
import { prisma } from '@/lib/prisma';
import { finishMatch } from '@/services/matchService';
import { FinishMatchInputSchema } from '@/schemas/contracts';
import { markAssignedNotificationsRead } from './finish-notify.logic';
import { cascadeFinishMatchGroup, finishRootOrTemplateAndCascade, resolveFinishAuthority } from './finish-cascade.logic';
import { assertMatchWritable } from '../match-personal-writable-guard.logic';
import { flexibleIdValidator } from '@/schemas/common';
import { recordMatchAudit } from '@/services/match-audit.service';

const ParamsSchema = z.object({ id: flexibleIdValidator });

async function finishRootMatch(
  match: any,
  id: string,
  userId: string,
  reason?: z.infer<typeof FinishMatchInputSchema>['reason'],
  note?: string | null,
) {
  const cascadedMatchIds = await finishRootOrTemplateAndCascade({ match, reason: reason ?? undefined, note: note ?? undefined });
  await recordMatchAudit({ action: 'MATCH_FINISHED', matchId: id, actorUserId: userId, ctId: match.ctId, meta: { finishReason: reason ?? 'OUTRO', cascadedCount: cascadedMatchIds.length } });
  return NextResponse.json({ id, state: 'FINISHED', cascadedMatchIds });
}

async function finishSingleMatch(params: {
  id: string; ctId: string | null; sourceMatchId: string | null; shouldCascade: boolean;
  userId: string; data: z.infer<typeof FinishMatchInputSchema>;
}): Promise<NextResponse> {
  const { id, ctId, sourceMatchId, shouldCascade, userId, data } = params;
  const result = await finishMatch(id, data.scoreState, {
    reason: data.reason, note: data.note, expectedVersion: data.version,
    winnerId: data.winnerId, isManualScoreEdit: data.isManualScoreEdit, editedByUserId: userId,
  });
  if (!result) return NextResponse.json({ error: 'MATCH_NOT_FOUND' }, { status: 404 });
  if ('error' in result) return NextResponse.json({ error: result.error }, { status: result.error === 'VERSION_CONFLICT' ? 409 : 422 });

  const notifyPromise = shouldCascade
    ? cascadeFinishMatchGroup({ rootId: sourceMatchId ?? id, finishedMatchId: id, reason: data.reason, note: data.note })
    : markAssignedNotificationsRead(userId, id, sourceMatchId);
  await Promise.all([
    notifyPromise,
    recordMatchAudit({ action: 'MATCH_FINISHED', matchId: id, actorUserId: userId, ctId, meta: { finishReason: data.reason ?? 'NORMAL', winnerId: data.winnerId ?? null } }),
  ]);
  return NextResponse.json(result);
}

async function handleMatchFinish(
  request: NextRequest, id: string, user: { id: string }, actor: Parameters<typeof resolveFinishAuthority>[1],
): Promise<NextResponse> {
  const parsed = FinishMatchInputSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'VALIDATION_ERROR', details: parsed.error.flatten() }, { status: 400 });

  const match = await prisma.match.findFirst({
    where: { id },
    select: {
      id: true, state: true, createdByUserId: true, ctId: true, isTemplate: true, isPublicTemplate: true,
      eventScope: true, sourceMatchId: true,
      sourceMatch: { select: { ctId: true, createdByUserId: true, isPublicTemplate: true, eventScope: true } },
    },
  });
  if (!match) return NextResponse.json({ error: 'MATCH_NOT_FOUND', message: 'Partida não encontrada' }, { status: 404 });

  const authority = resolveFinishAuthority(match, actor, user.id);
  if (!authority.canFinish) return NextResponse.json({ error: 'FORBIDDEN', message: 'Sem permissão para alterar o estado desta partida' }, { status: 403 });
  const blocked = await assertMatchWritable(match.ctId, user.id, actor);
  if (blocked) return blocked;

  const isRootOrDone = Boolean(match.isTemplate || match.isPublicTemplate || match.state === 'FINISHED');
  if (isRootOrDone && authority.shouldCascade) return finishRootMatch(match, id, user.id, parsed.data.reason, parsed.data.note);
  return finishSingleMatch({ id, ctId: match.ctId, sourceMatchId: match.sourceMatchId, shouldCascade: authority.shouldCascade, userId: user.id, data: parsed.data });
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  return withAccessHandler(request, null, null, async ({ user, actor }) => {
    try {
      const parsedParams = ParamsSchema.safeParse(await params);
      if (!parsedParams.success) return NextResponse.json({ error: 'INVALID_PARAMS' }, { status: 400 });
      return await handleMatchFinish(request, parsedParams.data.id, user, actor);
    } catch (error) {
      logger.error('[MATCH FINISH]', error);
      return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
    }
  });
}
