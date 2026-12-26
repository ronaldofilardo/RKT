import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import type { RLSUser } from '@/lib/rls-context';
import { bumpSessionVersion, invalidateActor } from '@/services/accessService';

/**
 * Encerra o vínculo do atleta com o clube (soft delete em PlayerCT, R-33).
 * Cadastro (Player), conta (User), histórico de partidas e consentimentos ECA são preservados.
 */
export async function removeAthleteFromClub(
  ctId: string, user: RLSUser, params: Promise<{ id: string }>,
) {
  try {
    const { id } = await params;

    const playerCT = await prisma.playerCT.findFirst({
      where: {
        ctId,
        status: { in: ['ACTIVE', 'INACTIVE', 'PENDING'] },
        OR: [{ id }, { playerId: id }, { player: { userId: id } }],
      },
      include: { player: { select: { id: true, name: true, userId: true } } },
    });
    if (!playerCT) {
      return NextResponse.json(
        { error: 'NOT_FOUND', message: 'Atleta não encontrado no elenco do clube' },
        { status: 404 },
      );
    }

    await prisma.playerCT.update({
      where: { id: playerCT.id },
      data: {
        status: 'ENDED',
        endedAt: new Date(),
        endedReason: 'GESTOR_REMOVED',
        endedByUserId: user.id,
      },
    });

    if (playerCT.player.userId) {
      if (typeof invalidateActor === 'function') invalidateActor(playerCT.player.userId);
      const otherActive = await prisma.playerCT.count({
        where: { playerId: playerCT.player.id, status: 'ACTIVE' },
      });
      if (otherActive === 0 && typeof bumpSessionVersion === 'function') {
        await bumpSessionVersion(playerCT.player.userId, { actorUserId: user.id, reason: 'ATHLETE_CLUB_REMOVED' });
      }
    }

    await prisma.auditLog.create({
      data: {
        actorUserId: user.id,
        action: 'ATLETA_REMOVIDO_ELENCO',
        resourceType: 'PlayerCT',
        resourceId: playerCT.id,
        ctId,
        meta: { playerId: playerCT.player.id, name: playerCT.player.name },
      },
    });

    return NextResponse.json(
      { removed: true, playerId: playerCT.player.id },
      { status: 200 },
    );
  } catch (error) {
    logger.error('[GESTOR ATHLETE REMOVE]', error);
    return reportApiError(error);
  }
}
