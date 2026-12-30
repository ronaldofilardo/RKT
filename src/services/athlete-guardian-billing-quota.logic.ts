import { prisma } from '@/lib/prisma';

export async function findFamilyHolderUserId(playerId: string): Promise<string | null> {
  if (typeof prisma.guardianLink?.findFirst === 'function') {
    const link = await prisma.guardianLink.findFirst({
      where: { playerId, status: 'ACTIVE', revokedAt: null },
      select: { guardianUserId: true },
    });
    if (link?.guardianUserId) return link.guardianUserId;
  }
  if (typeof prisma.player?.findUnique === 'function') {
    const adult = await prisma.player.findUnique({
      where: { id: playerId },
      select: { createdByUserId: true, guardianGate: true },
    });
    if (adult && String(adult.guardianGate) === 'FAMILY_ADULT' && adult.createdByUserId) {
      return adult.createdByUserId;
    }
  }
  return null;
}

export async function isPlayerCoveredByFamilyQuota(
  holderUserId: string,
  playerId: string,
  dependentQuota: number,
): Promise<boolean> {
  const minorLinks = await prisma.guardianLink.findMany({
    where: {
      guardianUserId: holderUserId,
      status: 'ACTIVE',
      revokedAt: null,
      player: { playerCts: { none: { status: 'ACTIVE' } } },
    },
    orderBy: [{ confirmedAt: 'asc' }, { createdAt: 'asc' }],
    select: { playerId: true, createdAt: true },
  });
  const adults = typeof prisma.player?.findMany === 'function'
    ? await prisma.player.findMany({
        where: {
          createdByUserId: holderUserId,
          guardianGate: 'FAMILY_ADULT' as any,
          playerCts: { none: { status: 'ACTIVE' } },
        },
        orderBy: { createdAt: 'asc' },
        select: { id: true, createdAt: true },
      })
    : [];

  const combined = [
    ...minorLinks.map((l) => ({ playerId: l.playerId, createdAt: l.createdAt?.getTime?.() ?? 0 })),
    ...adults.map((a) => ({ playerId: a.id, createdAt: a.createdAt?.getTime?.() ?? 0 })),
  ]
    .sort((a, b) => a.createdAt - b.createdAt)
    .slice(0, dependentQuota);

  return combined.some((item) => item.playerId === playerId);
}
