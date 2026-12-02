import { prisma } from '@/lib/prisma';
import { loadGestorExternalScheduledMatches } from './gestor-external-matches.logic';
import { resolveCreatorRoleLabel } from '@/app/gestor/gestor-match-display.logic';
import { GESTOR_MATCH_SELECT } from './gestor-matches-select';
import {
  buildAthleteCreatorSinceConditions,
  buildPlayerSinceConditions,
  type AthleteUserSinceLink,
  type PlayerSinceLink,
} from './gestor-matches-since.logic';

async function queryClubMatches(
  ctId: string,
  staffUserIds: string[],
  playerLinks: PlayerSinceLink[],
  athleteUserLinks: AthleteUserSinceLink[],
) {
  const clubPlayerIds = playerLinks.map((p) => p.playerId);
  const athleteCond = buildPlayerSinceConditions(playerLinks);
  const athleteCreatorCond = buildAthleteCreatorSinceConditions(athleteUserLinks);

  const rows = await prisma.match.findMany({
    where: {
      deletedAt: null,
      OR: [
        { ctId },
        ...(staffUserIds.length > 0 ? [{ createdByUserId: { in: staffUserIds } }] : []),
        { sourceMatch: { ctId, eventScope: 'PRIVATE_CLUB' } },
        ...athleteCond,
        ...athleteCreatorCond,
      ],
    },
    select: GESTOR_MATCH_SELECT,
    orderBy: { createdAt: 'desc' },
    take: 150,
  });

  return rows.map(({ _count, ...m }) => ({
    ...m,
    pointCount: _count?.pointLog ?? 0,
    creatorRoleLabel: resolveCreatorRoleLabel(m.createdByUser),
    player1: m.player1 ? { ...m.player1, isClubAthlete: clubPlayerIds.includes(m.player1.id) } : m.player1,
    player2: m.player2 ? { ...m.player2, isClubAthlete: clubPlayerIds.includes(m.player2.id) } : m.player2,
    player1Partner: m.player1Partner ? { ...m.player1Partner, isClubAthlete: clubPlayerIds.includes(m.player1Partner.id) } : (m.player1Partner ?? null),
    player2Partner: m.player2Partner ? { ...m.player2Partner, isClubAthlete: clubPlayerIds.includes(m.player2Partner.id) } : (m.player2Partner ?? null),
    isDesignatedAnnotator: Boolean(
      m.isOfficialClubAnnotation ||
      (m.sourceMatch?.assignedCoachId && m.createdByUserId === m.sourceMatch.assignedCoachId) ||
      (Array.isArray((m.sourceMatch as any)?.assignedCoaches) && (m.sourceMatch as any).assignedCoaches.some((ac: any) => ac.coach?.id === m.createdByUserId)),
    ),
  }));
}

export async function loadGestorMatchesData(ctId: string) {
  const [memberships, playerCts] = await Promise.all([
    prisma.membership.findMany({ where: { ctId, status: 'ACTIVE' }, select: { userId: true } }),
    prisma.playerCT.findMany({
      where: { ctId, status: 'ACTIVE' },
      select: { playerId: true, since: true, player: { select: { userId: true } } },
    }),
  ]);

  const staffUserIds = Array.from(new Set(memberships.map((m) => m.userId)));
  const staffSet = new Set(staffUserIds);
  const playerLinks: PlayerSinceLink[] = playerCts.map((p) => ({
    playerId: p.playerId,
    since: p.since ?? new Date(0),
  }));
  const athleteUserLinks: AthleteUserSinceLink[] = playerCts
    .filter((p) => p.player.userId && !staffSet.has(p.player.userId))
    .map((p) => ({ userId: p.player.userId as string, since: p.since ?? new Date(0) }));
  const clubUserIds = Array.from(new Set([...staffUserIds, ...athleteUserLinks.map((a) => a.userId)]));

  const [items, externalItems] = await Promise.all([
    queryClubMatches(ctId, staffUserIds, playerLinks, athleteUserLinks),
    loadGestorExternalScheduledMatches(ctId, clubUserIds, playerLinks),
  ]);

  return { items, externalItems };
}

export async function loadGestorClubMatches(ctId: string) {
  const data = await loadGestorMatchesData(ctId);
  return data.items;
}
