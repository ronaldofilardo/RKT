import { NextRequest, NextResponse } from 'next/server';
import { logger } from '@/lib/logger';
import { prisma } from '@/lib/prisma';
import { deleteMatch } from '@/services/matchService';
import { DeleteMatchInputSchema } from '@/schemas/contracts';
import { assertCtWritable } from '@/services/ct-billing-guard';
import { assertNotTrialOnDelete } from './match-delete-trial-guard.logic';
import { resolveGestorCtIdForMatch } from './match-delete-access.logic';
import type { Actor } from '@/core/access';

/**
 * DELETE /api/matches/[id] — valida payload, confere autoria ou gestão do CT e delega para `deleteMatch`.
 */
export async function handleMatchDelete(
  request: NextRequest,
  currentUserId: string,
  id: string,
  actor?: Actor,
): Promise<NextResponse> {
  try {
    const searchParams = request.nextUrl.searchParams;
    const type = searchParams.get('type') || 'soft';
    const reason = searchParams.get('reason') || undefined;

    const parsed = DeleteMatchInputSchema.safeParse({ type, reason });
    if (!parsed.success) {
      return NextResponse.json({ error: 'VALIDATION_ERROR', details: parsed.error.flatten() }, { status: 400 });
    }

    const match = await prisma.match.findFirst({
      where: { id, deletedAt: null },
      select: {
        createdByUserId: true,
        ctId: true,
        player1Id: true,
        player2Id: true,
        player1PartnerId: true,
        player2PartnerId: true,
        sourceMatch: { select: { ctId: true } },
      },
    });
    if (!match) return NextResponse.json({ error: 'MATCH_NOT_FOUND' }, { status: 404 });

    const isCreator = match.createdByUserId === currentUserId;
    const gestorCtId = await resolveGestorCtIdForMatch(actor, match);
    const isGestor = Boolean(gestorCtId);
    if (!isCreator && !isGestor) {
      return NextResponse.json(
        { error: 'FORBIDDEN', message: 'Apenas o anotador criador pode excluir sua partida' },
        { status: 403 },
      );
    }

    const effectiveCtId = match.ctId ?? match.sourceMatch?.ctId ?? gestorCtId;
    const blocked = await assertCtWritable(effectiveCtId);
    if (blocked) return blocked;

    const trialBlocked = await assertNotTrialOnDelete(currentUserId, effectiveCtId, actor);
    if (trialBlocked) return trialBlocked;

    const result = await deleteMatch(id, {
      type: parsed.data.type,
      reason: parsed.data.reason,
      deletedBy: currentUserId,
      allowFinishedSoftDelete: isGestor && parsed.data.type === 'soft',
    });
    if ('error' in result) {
      const status = result.error === 'MATCH_NOT_FOUND' ? 404 : 422;
      return NextResponse.json({ error: result.error, message: result.error }, { status });
    }

    return NextResponse.json(result);
  } catch (error) {
    logger.error('[MATCH DELETE]', error);
    return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
  }
}
