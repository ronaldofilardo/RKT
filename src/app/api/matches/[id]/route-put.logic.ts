import { NextRequest, NextResponse } from 'next/server';
import { logger } from '@/lib/logger';
import { prisma } from '@/lib/prisma';
import { updateMatch } from '@/services/matchService';
import { propagateTemplateUpdate } from '@/services/match-template-propagation.logic';
import { assertCtWritable } from '@/services/ct-billing-guard';
import { assertPersonalWritable } from './match-personal-writable-guard.logic';
import {
  canEditMatch,
  MatchPutBodySchema,
  sanitizeUpdatedMatchResponse,
} from './route-put-auth.logic';
import type { Actor } from '@/core/access';

/**
 * PUT /api/matches/[id] — confere autoria, valida body, extrai `version`
 * (controle otimista) e delega para `updateMatch`. Mapeia VERSION_CONFLICT → 409.
 */
export async function handleMatchPut(
  request: NextRequest,
  currentUserId: string,
  id: string,
  actor?: Actor | null,
): Promise<NextResponse> {
  try {
    const match = await prisma.match.findFirst({
      where: { id },
      select: {
        createdByUserId: true,
        isPublicTemplate: true,
        isTemplate: true,
        ctId: true,
        sourceMatch: { select: { ctId: true } },
      },
    });

    if (!match) {
      return NextResponse.json({ error: 'MATCH_NOT_FOUND' }, { status: 404 });
    }

    const allowed = await canEditMatch(match, currentUserId, id);
    if (!allowed) {
      return NextResponse.json(
        { error: 'FORBIDDEN', message: 'Apenas o anotador criador ou o gestor do clube podem editar a partida' },
        { status: 403 },
      );
    }

    const effectiveCtId = match.ctId ?? match.sourceMatch?.ctId ?? null;
    const blocked = effectiveCtId
      ? await assertCtWritable(effectiveCtId)
      : await assertPersonalWritable(currentUserId, actor);
    if (blocked) return blocked;

    const rawBody = (await request.json().catch(() => null)) ?? {};
    const parsed = MatchPutBodySchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'VALIDATION_ERROR', details: parsed.error.flatten() },
        { status: 400 },
      );
    }
    const { version, ...data } = parsed.data;
    const expectedVersion = typeof version === 'number' ? version : undefined;
    const updated = await updateMatch(id, data, expectedVersion, currentUserId);

    if (!updated) {
      return NextResponse.json({ error: 'MATCH_NOT_FOUND' }, { status: 404 });
    }

    if ('error' in updated) {
      if (updated.error === 'VERSION_CONFLICT') {
        return NextResponse.json(
          { error: 'VERSION_CONFLICT', message: 'A partida foi atualizada simultaneamente por outro usuário.' },
          { status: 409 },
        );
      }
      return NextResponse.json({ error: updated.error }, { status: 400 });
    }

    if (match.isPublicTemplate || match.isTemplate) {
      await propagateTemplateUpdate(id, updated as unknown as Record<string, unknown>);
    }

    return NextResponse.json(sanitizeUpdatedMatchResponse(updated as unknown as Record<string, unknown>));
  } catch (error) {
    logger.error('[MATCH PUT]', error);
    return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
  }
}
