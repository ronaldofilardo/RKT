import { prisma } from '@/lib/prisma';
import { resolveCreatorRoleLabel } from '@/app/gestor/gestor-match-display.logic';
import { GESTOR_EXTERNAL_MATCH_SELECT } from './gestor-external-matches-select';
import { stripMatchScoreHistory } from './gestor-match-score-strip.logic';
import { enrichPlayerWithCoachLink, loadExternalCoachNameMap } from './gestor-matches-coach-links.logic';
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
  const clubPlayerSet = new Set(clubPlayerIds);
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
      visibility: { not: 'PRIVATE' },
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

  const coachMap = await loadExternalCoachNameMap(rows as any[], clubPlayerSet);
  return rows.map((m: any) => ({
    ...m,
    scoreState: stripMatchScoreHistory(m.scoreState),
    pointCount: 0,
    isDesignatedAnnotator: false,
    sourceMatch: null,
    creatorRoleLabel: resolveCreatorRoleLabel(m.createdByUser),
    player1: enrichPlayerWithCoachLink(m.player1, Boolean(m.player1 && clubPlayerSet.has(m.player1.id)), coachMap),
    player2: enrichPlayerWithCoachLink(m.player2, Boolean(m.player2 && clubPlayerSet.has(m.player2.id)), coachMap),
    player1Partner: enrichPlayerWithCoachLink(m.player1Partner, Boolean(m.player1Partner && clubPlayerSet.has(m.player1Partner.id)), coachMap),
    player2Partner: enrichPlayerWithCoachLink(m.player2Partner, Boolean(m.player2Partner && clubPlayerSet.has(m.player2Partner.id)), coachMap),
  }));
}
