import { guardianLinkActive } from '@/core/access';

export async function loadGuardianFamilyPlayers(
  tx: any,
  guardianUserId: string,
  now: Date = new Date(),
): Promise<Map<string, string>> {
  const [links, adults] = await Promise.all([
    tx.guardianLink.findMany({
      where: { guardianUserId, status: 'ACTIVE', revokedAt: null },
      select: {
        playerId: true,
        confirmedAt: true,
        revokedAt: true,
        player: { select: { id: true, name: true, birthDate: true } },
      },
    }),
    typeof tx.player?.findMany === 'function'
      ? tx.player.findMany({
          where: { createdByUserId: guardianUserId, guardianGate: 'FAMILY_ADULT', mergedIntoId: null },
          select: { id: true, name: true },
        })
      : Promise.resolve([]),
  ]);

  const map = new Map<string, string>();
  for (const l of links) {
    const active = l.player?.birthDate !== undefined
      ? guardianLinkActive({ confirmedAt: l.confirmedAt ?? new Date(0), revokedAt: l.revokedAt ?? null }, l.player.birthDate, now)
      : true;
    if (active && l.player?.name) map.set(l.playerId, l.player.name);
  }
  for (const a of adults) {
    if (a?.id && a?.name) map.set(a.id, a.name);
  }
  return map;
}
