import { prisma } from '@/lib/prisma';
import { loadGestorExternalScheduledMatches } from './gestor-external-matches.logic';
import { GESTOR_MATCH_SELECT } from './gestor-matches-select';
import { findClubMatchIdsPage } from './gestor-matches-ids.logic';
import { loadExternalCoachNameMap } from './gestor-matches-coach-links.logic';
import { mapClubMatchRows } from './gestor-matches-mapper.logic';
import {
  buildAthleteCreatorSinceConditions, buildPlayerSinceConditions,
  type AthleteUserSinceLink, type PlayerSinceLink,
} from './gestor-matches-since.logic';

export interface LoadGestorMatchesOptions {
  limit?: number;
  offset?: number;
}

async function fetchClubMatchRowsPage(
  ctId: string, staffUserIds: string[], playerLinks: PlayerSinceLink[],
  athleteUserLinks: AthleteUserSinceLink[], limit: number, offset: number,
) {
  const ids = await findClubMatchIdsPage(ctId, staffUserIds, limit + 1, offset);
  if (ids !== null) {
    const pageIds = ids.ids.slice(0, limit);
    const rows = pageIds.length > 0
      ? await prisma.match.findMany({ where: { id: { in: pageIds } }, select: GESTOR_MATCH_SELECT, orderBy: { createdAt: 'desc' } })
      : [];
    return { rows, hasMore: ids.ids.length > limit, total: ids.total };
  }
  const rows = await prisma.match.findMany({
    where: {
      deletedAt: null,
      OR: [
        { ctId },
        ...(staffUserIds.length > 0 ? [{ createdByUserId: { in: staffUserIds } }] : []),
        { sourceMatch: { ctId, eventScope: 'PRIVATE_CLUB' } },
        ...buildPlayerSinceConditions(playerLinks),
        ...buildAthleteCreatorSinceConditions(athleteUserLinks),
      ],
    },
    select: GESTOR_MATCH_SELECT, orderBy: { createdAt: 'desc' }, skip: offset, take: limit + 1,
  });
  return { rows: rows.slice(0, limit), hasMore: rows.length > limit, total: null };
}

export async function loadGestorMatchesData(ctId: string, options: LoadGestorMatchesOptions = {}) {
  const safeLimit = Math.min(Math.max(options.limit ?? 30, 1), 150);
  const safeOffset = Math.max(options.offset ?? 0, 0);
  const [memberships, playerCts] = await Promise.all([
    prisma.membership.findMany({ where: { ctId, status: 'ACTIVE' }, select: { userId: true } }),
    prisma.playerCT.findMany({ where: { ctId, status: 'ACTIVE' }, select: { playerId: true, since: true, player: { select: { userId: true } } } }),
  ]);

  const staffUserIds = Array.from(new Set(memberships.map((m) => m.userId)));
  const staffSet = new Set(staffUserIds);
  const playerLinks: PlayerSinceLink[] = playerCts.map((p) => ({ playerId: p.playerId, since: p.since ?? new Date(0) }));
  const athleteUserLinks: AthleteUserSinceLink[] = playerCts
    .filter((p) => p.player.userId && !staffSet.has(p.player.userId))
    .map((p) => ({ userId: p.player.userId as string, since: p.since ?? new Date(0) }));
  const clubUserIds = Array.from(new Set([...staffUserIds, ...athleteUserLinks.map((a) => a.userId)]));
  const clubPlayerSet = new Set(playerLinks.map((p) => p.playerId));

  const [clubPage, externalItems] = await Promise.all([
    fetchClubMatchRowsPage(ctId, staffUserIds, playerLinks, athleteUserLinks, safeLimit, safeOffset),
    safeOffset === 0 ? loadGestorExternalScheduledMatches(ctId, clubUserIds, playerLinks) : Promise.resolve([]),
  ]);
  const coachMap = await loadExternalCoachNameMap(clubPage.rows as any[], clubPlayerSet);

  return {
    items: mapClubMatchRows(clubPage.rows, clubPlayerSet, coachMap),
    externalItems,
    total: clubPage.total,
    hasMore: clubPage.hasMore,
    nextOffset: clubPage.hasMore ? safeOffset + safeLimit : null,
  };
}

export async function loadGestorClubMatches(ctId: string) {
  const data = await loadGestorMatchesData(ctId, { limit: 150, offset: 0 });
  return data.items;
}
