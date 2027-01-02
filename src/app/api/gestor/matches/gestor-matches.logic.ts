import { prisma } from '@/lib/prisma';
import { loadGestorExternalScheduledMatches } from './gestor-external-matches.logic';
import { GESTOR_MATCH_SELECT } from './gestor-matches-select';
import { findClubMatchIdsPage } from './gestor-matches-ids.logic';
import { loadExternalCoachNameMap } from './gestor-matches-coach-links.logic';
import { loadMatchesLiveActivity } from './gestor-matches-activity.logic';
import { mapClubMatchRows } from './gestor-matches-mapper.logic';
import {
  buildAthleteCreatorSinceConditions, buildPlayerSinceConditions, buildStaffWindowConditions,
  type AthleteUserSinceLink, type PlayerSinceLink, type StaffWindowLink,
} from './gestor-matches-since.logic';

export interface LoadGestorMatchesOptions {
  limit?: number;
  offset?: number;
}

async function fetchClubMatchRowsPage(
  ctId: string, staffLinks: StaffWindowLink[], playerLinks: PlayerSinceLink[],
  athleteUserLinks: AthleteUserSinceLink[], limit: number, offset: number,
) {
  const staffUserIds = staffLinks.map((s) => s.userId);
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
        ...buildStaffWindowConditions(staffLinks),
        { sourceMatch: { ctId, eventScope: 'PRIVATE_CLUB' } },
        { sourceMatch: { ctId }, isOfficialClubAnnotation: true },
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
    prisma.membership.findMany({
      where: { ctId, status: { in: ['ACTIVE', 'SUSPENDED', 'ENDED'] } },
      select: { userId: true, status: true, createdAt: true, endedAt: true },
    }),
    prisma.playerCT.findMany({
      where: { ctId, status: { in: ['ACTIVE', 'INACTIVE', 'ENDED'] } },
      select: { playerId: true, status: true, since: true, endedAt: true, player: { select: { userId: true } } },
    }),
  ]);

  const staffLinks: StaffWindowLink[] = memberships.map((m) => ({
    userId: m.userId,
    status: m.status,
    createdAt: m.createdAt,
    endedAt: m.status && m.status !== 'ACTIVE' ? (m.endedAt ?? new Date()) : m.endedAt,
  }));
  const staffSet = new Set(staffLinks.map((m) => m.userId));
  const playerLinks: PlayerSinceLink[] = playerCts.map((p) => ({
    playerId: p.playerId, since: p.since ?? new Date(0), endedAt: p.endedAt ?? null,
  }));
  const athleteUserLinks: AthleteUserSinceLink[] = playerCts
    .filter((p) => p.player.userId && !staffSet.has(p.player.userId))
    .map((p) => ({ userId: p.player.userId as string, since: p.since ?? new Date(0), endedAt: p.endedAt ?? null }));
  const clubUserIds = Array.from(new Set([...staffSet, ...athleteUserLinks.map((a) => a.userId)]));
  const clubPlayerSet = new Set(playerLinks.map((p) => p.playerId));

  const [clubPage, externalItems] = await Promise.all([
    fetchClubMatchRowsPage(ctId, staffLinks, playerLinks, athleteUserLinks, safeLimit, safeOffset),
    safeOffset === 0 ? loadGestorExternalScheduledMatches(ctId, clubUserIds, playerLinks) : Promise.resolve([]),
  ]);
  const [coachMap, liveActivityMap] = await Promise.all([
    loadExternalCoachNameMap(clubPage.rows as any[], clubPlayerSet),
    loadMatchesLiveActivity(clubPage.rows as any[]),
  ]);

  return {
    items: mapClubMatchRows(clubPage.rows, clubPlayerSet, coachMap, liveActivityMap, ctId),
    externalItems, total: clubPage.total, hasMore: clubPage.hasMore,
    nextOffset: clubPage.hasMore ? safeOffset + safeLimit : null,
  };
}

export async function loadGestorClubMatches(ctId: string) {
  const data = await loadGestorMatchesData(ctId, { limit: 150, offset: 0 });
  return data.items;
}
