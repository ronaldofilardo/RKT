import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { logger } from '@/lib/logger';
import { withAccessHandler } from '@/lib/access-handler';
import { prisma } from '@/lib/prisma';
import { finishMatch } from '@/services/matchService';
import { FinishMatchInputSchema } from '@/schemas/contracts';
import { emitMatchEvent } from '@/lib/match-events';
import { markAssignedNotificationsRead } from './finish-notify.logic';
import {
  cascadeFinishMatchGroup,
  finishRootOrTemplateAndCascade,
  resolveFinishAuthority,
} from './finish-cascade.logic';
import { assertCtWritable } from '@/services/ct-billing-guard';
import { flexibleIdValidator } from '@/schemas/common';
import { recordMatchAudit } from '@/services/match-audit.service';

const ParamsSchema = z.object({ id: flexibleIdValidator });

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  return withAccessHandler(request, null, null, async ({ user, actor }) => {
    try {
      const parsedParams = ParamsSchema.safeParse(await params);
      if (!parsedParams.success) return NextResponse.json({ error: 'INVALID_PARAMS' }, { status: 400 });
      const { id } = parsedParams.data;
      const body = await request.json().catch(() => null);
      const parsed = FinishMatchInputSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: 'VALIDATION_ERROR', details: parsed.error.flatten() }, { status: 400 });
      }

      const match = await prisma.match.findFirst({
        where: { id },
        select: {
          id: true, state: true, createdByUserId: true, ctId: true,
          isTemplate: true, isPublicTemplate: true, eventScope: true, sourceMatchId: true,
          sourceMatch: { select: { ctId: true, createdByUserId: true, isPublicTemplate: true, eventScope: true } },
        },
      });
      if (!match) {
        return NextResponse.json({ error: 'MATCH_NOT_FOUND', message: 'Partida não encontrada' }, { status: 404 });
      }

      const authority = resolveFinishAuthority(match, actor, user.id);
      if (!authority.canFinish) {
        return NextResponse.json({ error: 'FORBIDDEN', message: 'Sem permissão para alterar o estado desta partida' }, { status: 403 });
      }

      const blocked = await assertCtWritable(match.ctId);
      if (blocked) return blocked;

      const isRootOrAlreadyFinished = Boolean(match.isTemplate || match.isPublicTemplate || match.state === 'FINISHED');
      if (isRootOrAlreadyFinished && authority.shouldCascade) {
        const cascadedMatchIds = await finishRootOrTemplateAndCascade({ match, reason: parsed.data.reason, note: parsed.data.note });
        await recordMatchAudit({
          action: 'MATCH_FINISHED', matchId: id, actorUserId: user.id, ctId: match.ctId,
          meta: { finishReason: parsed.data.reason ?? 'OUTRO', cascadedCount: cascadedMatchIds.length },
        });
        return NextResponse.json({ id, state: 'FINISHED', cascadedMatchIds });
      }

      const result = await finishMatch(id, parsed.data.scoreState, {
        reason: parsed.data.reason, note: parsed.data.note, expectedVersion: parsed.data.version,
        winnerId: parsed.data.winnerId, isManualScoreEdit: parsed.data.isManualScoreEdit, editedByUserId: user?.id,
      });
      if (!result) return NextResponse.json({ error: 'MATCH_NOT_FOUND' }, { status: 404 });
      if ('error' in result) {
        return NextResponse.json({ error: result.error }, { status: result.error === 'VERSION_CONFLICT' ? 409 : 422 });
      }

      emitMatchEvent(id, 'state_changed', { action: 'match_finished', scoreState: parsed.data.scoreState });
      const notifyPromise = authority.shouldCascade
        ? cascadeFinishMatchGroup({ rootId: match.sourceMatchId ?? id, finishedMatchId: id, reason: parsed.data.reason, note: parsed.data.note })
        : markAssignedNotificationsRead(user.id, id, match.sourceMatchId);
      await Promise.all([
        notifyPromise,
        recordMatchAudit({
          action: 'MATCH_FINISHED', matchId: id, actorUserId: user.id, ctId: match.ctId,
          meta: { finishReason: parsed.data.reason ?? 'NORMAL', winnerId: parsed.data.winnerId ?? null },
        }),
      ]);

      return NextResponse.json(result);
    } catch (error) {
      logger.error('[MATCH FINISH]', error);
      return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
    }
  });
}
