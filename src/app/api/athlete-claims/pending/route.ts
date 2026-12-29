import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAccessUserFromRequest } from '@/lib/auth-credentials.logic';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';

export async function GET(request: NextRequest) {
  try {
    const user = await getAccessUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'UNAUTHORIZED', message: 'Token de acesso requerido' }, { status: 401 });
    }

    const claims = await prisma.athleteClaim.findMany({
      where: {
        userId: user.id,
        status: 'PENDING',
        player: { userId: null, mergedIntoId: null },
      },
      select: {
        id: true,
        playerId: true,
        createdAt: true,
        player: {
          select: {
            id: true,
            name: true,
            createdByUser: { select: { name: true } },
            _count: {
              select: {
                matchesAsPlayer1: true,
                matchesAsPlayer2: true,
                matchesAsPlayer1Partner: true,
                matchesAsPlayer2Partner: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    const claimIds = claims.map((c) => c.id);
    const linkOrigins = claimIds.length > 0
      ? await prisma.auditLog.findMany({
          where: {
            resourceType: 'AthleteClaim',
            resourceId: { in: claimIds },
            action: 'ATHLETE_CLAIM_LINK_POOL_REQUESTED',
          },
          select: { resourceId: true },
        })
      : [];
    const allowedIds = new Set(linkOrigins.map((a) => a.resourceId));

    const items = claims
      .filter((c) => allowedIds.has(c.id))
      .map((c) => {
      const cnt = c.player._count;
      return {
        id: c.id,
        playerId: c.playerId,
        playerName: c.player.name,
        createdByName: c.player.createdByUser?.name ?? null,
        matchesCount:
          cnt.matchesAsPlayer1 +
          cnt.matchesAsPlayer2 +
          cnt.matchesAsPlayer1Partner +
          cnt.matchesAsPlayer2Partner,
        createdAt: c.createdAt.toISOString(),
      };
    });

    return NextResponse.json({ claims: items });
  } catch (error) {
    logger.error('[ATHLETE CLAIMS PENDING GET]', error);
    return reportApiError(error);
  }
}
