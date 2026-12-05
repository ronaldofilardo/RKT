import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { logger } from '@/lib/logger';
import { withAccessHandler } from '@/lib/access-handler';
import { prisma } from '@/lib/prisma';
import { finishMatch } from '@/services/matchService';
import { getActor } from '@/services/accessService';
import { FinishMatchInputSchema } from '@/schemas/contracts';
import { emitMatchEvent } from '@/lib/match-events';
import { checkCanModifyMatchState } from '../state/state-route-guards.logic';
import { markAssignedNotificationsRead } from './finish-notify.logic';
import { assertCtWritable } from '@/services/ct-billing-guard';
import { flexibleIdValidator } from '@/schemas/common';
import { recordMatchAudit } from '@/services/match-audit.service';

const ParamsSchema = z.object({ id: flexibleIdValidator });

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  return withAccessHandler(request, null, null, async ({ user }) => {
    try {
      const parsedParams = ParamsSchema.safeParse(await params);
      if (!parsedParams.success) return NextResponse.json({ error: 'INVALID_PARAMS' }, { status: 400 });
      const { id } = parsedParams.data;
      const body = await request.json().catch(() => null);
      const parsed = FinishMatchInputSchema.safeParse(body);

      if (!parsed.success) {
        return NextResponse.json(
          { error: 'VALIDATION_ERROR', details: parsed.error.flatten() },
          { status: 400 },
        );
      }

      const match = await prisma.match.findFirst({
        where: { id },
        select: {
          id: true,
          player1Id: true,
          player2Id: true,
          player1PartnerId: true,
          player2PartnerId: true,
          createdByUserId: true,
          openForAnnotation: true,
          isTemplate: true,
          sourceMatchId: true,
          ctId: true,
        },
      });

      if (!match) {
        return NextResponse.json({ error: 'MATCH_NOT_FOUND', message: 'Partida não encontrada' }, { status: 404 });
      }

      const actor = user ? await getActor(user.id) : null;
      const canModify = await checkCanModifyMatchState(match, id, user, actor?.athletePlayerId ?? null);
      if (!canModify) {
        return NextResponse.json(
          { error: 'FORBIDDEN', message: 'Sem permissão para alterar o estado desta partida' },
          { status: 403 },
        );
      }

      const blocked = await assertCtWritable(match.ctId);
      if (blocked) return blocked;

      const result = await finishMatch(id, parsed.data.scoreState, {
        reason: parsed.data.reason,
        note: parsed.data.note,
        expectedVersion: parsed.data.version,
        winnerId: parsed.data.winnerId,
        isManualScoreEdit: parsed.data.isManualScoreEdit,
        editedByUserId: user?.id,
      });

      if (!result) return NextResponse.json({ error: 'MATCH_NOT_FOUND' }, { status: 404 });
      if ('error' in result) {
        const status = result.error === 'VERSION_CONFLICT' ? 409 : 422;
        return NextResponse.json({ error: result.error }, { status });
      }

      emitMatchEvent(id, 'state_changed', { action: 'match_finished', scoreState: parsed.data.scoreState });
      await markAssignedNotificationsRead(user.id, id, match.sourceMatchId);
      await recordMatchAudit({
        action: 'MATCH_FINISHED', matchId: id, actorUserId: user.id, ctId: match.ctId,
        meta: { finishReason: parsed.data.reason ?? 'NORMAL', winnerId: parsed.data.winnerId ?? null },
      });

      return NextResponse.json(result);
    } catch (error) {
      logger.error('[MATCH FINISH]', error);
      return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
    }
  });
}
