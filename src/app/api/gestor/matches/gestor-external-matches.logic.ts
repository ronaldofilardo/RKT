import { prisma } from '@/lib/prisma';
import { resolveCreatorRoleLabel } from '@/app/gestor/gestor-match-display.logic';
import { GESTOR_EXTERNAL_MATCH_SELECT } from './gestor-external-matches-select';
import { buildPlayerSinceConditions, type PlayerSinceLink } from './gestor-matches-since.logic';

export async function loadGestorExternalScheduledMatches(
  ctId: string,
  clubUserIds: string[],
  clubPlayers: Array<string | PlayerSinceLink>,
) {
  if (clubPlayers.length === 0) return [];

  const hasSinceLinks = clubPlayers.some((item) => typeof item !== 'string');
  const links: PlayerSinceLink[] = clubPlayers.map((item) =>
    typeof item === 'string' ? { playerId: item, since: new Date(0) } : item,
  );
  const clubPlayerIds = links.map((l) => l.playerId);
  const orCond = hasSinceLinks
    ? buildPlayerSinceConditions(links)
    : [
        { player1Id: { in: clubPlayerIds } },
        { player2Id: { in: clubPlayerIds } },
        { player1PartnerId: { in: clubPlayerIds } },
        { player2PartnerId: { in: clubPlayerIds } },
      ];

  const rows = await prisma.match.findMany({
    where: {
      deletedAt: null,
      sourceMatchId: null,
      OR: orCond,
      AND: [
        { OR: [{ ctId: null }, { ctId: { not: ctId } }] },
        ...(clubUserIds.length > 0 ? [{ createdByUserId: { notIn: clubUserIds } }] : []),
      ],
    },
    select: GESTOR_EXTERNAL_MATCH_SELECT,
    orderBy: { createdAt: 'desc' },
    take: 50,
  });

  return rows.map((m: any) => ({
    ...m,
    pointCount: 0,
    isDesignatedAnnotator: false,
    sourceMatch: null,
    creatorRoleLabel: resolveCreatorRoleLabel(m.createdByUser),
    player1: m.player1 ? { ...m.player1, isClubAthlete: clubPlayerIds.includes(m.player1.id) } : m.player1,
    player2: m.player2 ? { ...m.player2, isClubAthlete: clubPlayerIds.includes(m.player2.id) } : m.player2,
    player1Partner: m.player1Partner ? { ...m.player1Partner, isClubAthlete: clubPlayerIds.includes(m.player1Partner.id) } : (m.player1Partner ?? null),
    player2Partner: m.player2Partner ? { ...m.player2Partner, isClubAthlete: clubPlayerIds.includes(m.player2Partner.id) } : (m.player2Partner ?? null),
  }));
}
