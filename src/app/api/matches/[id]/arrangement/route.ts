import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { flexibleIdValidator } from '@/schemas/common';
import { prisma } from '@/lib/prisma';
import { withAccessHandler } from '@/lib/access-handler';
import { ArrangementInputSchema } from '@/schemas/contracts';
import { validateDoublesArrangement } from '@/core/scoring/doubles';
import type { DoublesConfig, DoublesArrangement } from '@/core/scoring/types';
import { logger } from '@/lib/logger';
import { assertMatchWritable } from '../match-personal-writable-guard.logic';
import { updateArrangementTransaction } from './arrangement-transaction.logic';
import { resolveArrangementServeIndex, validateArrangementTarget } from './arrangement-guard.logic';

const ParamsSchema = z.object({ id: flexibleIdValidator });

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const parsedParams = ParamsSchema.safeParse(await params);
  if (!parsedParams.success) {
    return NextResponse.json({ error: 'VALIDATION_ERROR', message: 'ID de partida inválido', details: parsedParams.error.flatten() }, { status: 400 });
  }
  const { id } = parsedParams.data;

  return withAccessHandler(request, 'match:annotate', null, async ({ actor }) => {
    try {
      const body = await request.json();
      const parsed = ArrangementInputSchema.safeParse(body);

      if (!parsed.success) {
        return NextResponse.json(
          { error: 'VALIDATION_ERROR', details: parsed.error.flatten() },
          { status: 400 }
        );
      }

      const match = await prisma.match.findFirst({
        where: { id, deletedAt: null },
        include: { player1: true, player2: true, player1Partner: true, player2Partner: true },
      });

      if (!match) {
        return NextResponse.json({ error: 'MATCH_NOT_FOUND', message: 'Partida não encontrada' }, { status: 404 });
      }

      const guardError = await validateArrangementTarget(match, id, actor);
      if (guardError) return guardError;

      const blocked = await assertMatchWritable(match.ctId, actor.userId, actor);
      if (blocked) return blocked;

      if (match.matchType !== 'DOUBLES') {
        return NextResponse.json(
          { error: 'NOT_A_DOUBLES_MATCH', message: 'Apenas partidas de duplas possuem arranjo de jogadores' },
          { status: 400 }
        );
      }

      if (!match.player1PartnerId || !match.player2PartnerId) {
        return NextResponse.json(
          { error: 'MISSING_PARTNERS', message: 'Partida de duplas incompleta' },
          { status: 400 }
        );
      }

      const doublesConfig: DoublesConfig = {
        members: {
          player1: [match.player1Id, match.player1PartnerId],
          player2: [match.player2Id, match.player2PartnerId],
        },
        initial: {
          serveOrder: parsed.data.serveOrder,
          receiveDeuce: parsed.data.receiveDeuce,
        },
      };

      const serveIndex = resolveArrangementServeIndex(parsed.data.serveIndex, match.scoreState);
      const newArrangement: DoublesArrangement = {
        serveOrder: parsed.data.serveOrder,
        serveIndex,
        receiveDeuce: parsed.data.receiveDeuce,
      };

      if (!validateDoublesArrangement(doublesConfig, newArrangement)) {
        return NextResponse.json(
          { error: 'INVALID_DOUBLES_ARRANGEMENT', message: 'Arranjo de duplas inválido para os atletas desta partida' },
          { status: 400 }
        );
      }

      return await updateArrangementTransaction(id, match, parsed.data, newArrangement);
    } catch (error) {
      logger.error('[POST /api/matches/[id]/arrangement]', error);
      return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
    }
  });
}
