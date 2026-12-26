import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getGestorCtId, denyGestor } from '../_logic';
import { withAccessHandler } from '@/lib/access-handler';
import { resolveExpiredUnlinkRequests } from '@/services/club-unlink-sla.logic';

export async function GET(request: NextRequest) {
  const ctId = await getGestorCtId(request);
  if (!ctId) return denyGestor('Gestor não encontrado.');

  return withAccessHandler(request, 'platform:memberships:manage', () => ({ ctId }), async () => {
    await resolveExpiredUnlinkRequests({ ctId });
    const rows = await prisma.clubUnlinkRequest.findMany({
      where: { ctId, status: 'PENDING' },
      include: {
        player: { select: { id: true, name: true, birthDate: true } },
        requestedBy: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    return NextResponse.json({
      count: rows.length,
      items: rows.map((r) => ({
        id: r.id,
        targetType: r.targetType,
        playerId: r.playerId,
        playerName: r.player?.name ?? null,
        requestedByName: r.requestedBy.name,
        requestedByEmail: r.requestedBy.email,
        reason: r.reason,
        slaExpiresAt: r.slaExpiresAt.toISOString(),
        createdAt: r.createdAt.toISOString(),
      })),
    });
  });
}
