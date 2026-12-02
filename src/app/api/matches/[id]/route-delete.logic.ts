import { NextRequest, NextResponse } from 'next/server';
import { logger } from '@/lib/logger';
import { prisma } from '@/lib/prisma';
import { deleteMatch } from '@/services/matchService';
import { DeleteMatchInputSchema } from '@/schemas/contracts';
import { assertCtWritable } from '@/services/ct-billing-guard';
import type { Actor } from '@/core/access';

async function isGestorOfMatch(
  actor: Actor | undefined,
  match: {
    createdByUserId: string | null;
    ctId: string | null;
    player1Id: string;
    player2Id: string;
    player1PartnerId: string | null;
    player2PartnerId: string | null;
    sourceMatch?: { ctId: string | null } | null;
  },
): Promise<boolean> {
  const gestorCtIds = (actor?.memberships ?? [])
    .filter((m) => m.kind === 'GESTOR' && m.status === 'ACTIVE')
    .map((m) => m.ctId)
    .filter((ctId): ctId is string => Boolean(ctId));
  if (gestorCtIds.length === 0) return false;
  if (match.ctId && gestorCtIds.includes(match.ctId)) return true;
  if (match.sourceMatch?.ctId && gestorCtIds.includes(match.sourceMatch.ctId)) return true;

  if (match.createdByUserId) {
    const creatorMembership = await prisma.membership.findFirst({
      where: { userId: match.createdByUserId, ctId: { in: gestorCtIds }, status: 'ACTIVE' },
      select: { id: true },
    });
    if (creatorMembership) return true;
  }

  const playerIds = [match.player1Id, match.player2Id, match.player1PartnerId, match.player2PartnerId].filter(
    (pid): pid is string => Boolean(pid),
  );
  if (playerIds.length === 0) return false;
  const clubPlayer = await prisma.playerCT.findFirst({
    where: { playerId: { in: playerIds }, ctId: { in: gestorCtIds }, status: 'ACTIVE' },
    select: { id: true },
  });
  return Boolean(clubPlayer);
}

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
      where: { id },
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

    const allowed = match.createdByUserId === currentUserId || (await isGestorOfMatch(actor, match));
    if (!allowed) {
      return NextResponse.json(
        { error: 'FORBIDDEN', message: 'Apenas o anotador criador pode excluir sua partida' },
        { status: 403 },
      );
    }

    const blocked = await assertCtWritable(match.ctId ?? match.sourceMatch?.ctId);
    if (blocked) return blocked;

    const result = await deleteMatch(id, { type: parsed.data.type, reason: parsed.data.reason, deletedBy: currentUserId });
    if ('error' in result) {
      const status = result.error === 'MATCH_NOT_FOUND' ? 404 : 422;
      return NextResponse.json({ error: result.error, message: result.error }, { status });
    }

    // AuditLog: exclusão de partida
    try {
      await prisma.auditLog.create({
        data: {
          actorUserId: currentUserId,
          action: 'MATCH_DELETED',
          resourceType: 'Match',
          resourceId: id,
          meta: { type: parsed.data.type, reason: parsed.data.reason },
        },
      });
    } catch (err) {
      logger.warn('[MATCH DELETE AUDIT] Falha ao registrar log:', err);
    }

    return NextResponse.json(result);
  } catch (error) {
    logger.error('[MATCH DELETE]', error);
    return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
  }
}
