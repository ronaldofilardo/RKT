import type { MatchAccess } from '@/core/access';
import { prisma } from '@/lib/prisma';

const HISTORICAL_STATUSES = ['ACTIVE', 'INACTIVE', 'ENDED'];

function isPlayerCtValidForMatch(
  pct: { ctId: string; status: string; since: Date | null; endedAt: Date | null },
  matchCreatedAt: Date,
): boolean {
  if (pct.status === 'ACTIVE') return true;
  const since = pct.since ?? new Date(0);
  if (matchCreatedAt < since) return false;
  return pct.endedAt === null || matchCreatedAt <= pct.endedAt;
}

export async function getMatchAccess(
  matchId: string,
  fallbackMatch?: any,
): Promise<MatchAccess | null> {
  const buildFallback = (): MatchAccess | null => {
    if (!fallbackMatch) return null;
    return {
      createdByUserId: fallbackMatch.createdByUserId ?? null,
      ctId: fallbackMatch.ctId ?? null,
      isTemplate: Boolean(fallbackMatch.isTemplate),
      isOfficialClubAnnotation: Boolean(fallbackMatch.isOfficialClubAnnotation),
      annotatorUserIds: [],
      participantPlayerIds: [
        fallbackMatch.player1Id ?? fallbackMatch.player1?.id,
        fallbackMatch.player2Id ?? fallbackMatch.player2?.id,
        fallbackMatch.player1PartnerId ?? fallbackMatch.player1Partner?.id,
        fallbackMatch.player2PartnerId ?? fallbackMatch.player2Partner?.id,
      ].filter(Boolean),
      participantCtIds: fallbackMatch.ctId ? [fallbackMatch.ctId] : [],
    };
  };

  if (!prisma?.match?.findFirst) return buildFallback();
  try {
    const row = await prisma.match.findFirst({
      where: { id: matchId, deletedAt: null },
      select: {
        createdAt: true,
        createdByUserId: true,
        ctId: true,
        isTemplate: true,
        isOfficialClubAnnotation: true,
        player1Id: true,
        player2Id: true,
        player1PartnerId: true,
        player2PartnerId: true,
        annotationSessions: { select: { annotatorUserId: true } },
        player1: { select: { playerCts: { where: { status: { in: HISTORICAL_STATUSES } }, select: { ctId: true, status: true, since: true, endedAt: true } } } },
        player2: { select: { playerCts: { where: { status: { in: HISTORICAL_STATUSES } }, select: { ctId: true, status: true, since: true, endedAt: true } } } },
        player1Partner: { select: { playerCts: { where: { status: { in: HISTORICAL_STATUSES } }, select: { ctId: true, status: true, since: true, endedAt: true } } } },
        player2Partner: { select: { playerCts: { where: { status: { in: HISTORICAL_STATUSES } }, select: { ctId: true, status: true, since: true, endedAt: true } } } },
      },
    });
    if (!row) return buildFallback();

    const allPcts = [
      ...row.player1.playerCts,
      ...row.player2.playerCts,
      ...(row.player1Partner?.playerCts ?? []),
      ...(row.player2Partner?.playerCts ?? []),
    ];

    return {
      createdByUserId: row.createdByUserId,
      ctId: row.ctId,
      isTemplate: row.isTemplate,
      isOfficialClubAnnotation: row.isOfficialClubAnnotation,
      annotatorUserIds: row.annotationSessions.map(({ annotatorUserId }) => annotatorUserId),
      participantPlayerIds: [
        row.player1Id, row.player2Id, row.player1PartnerId, row.player2PartnerId,
      ].filter((playerId): playerId is string => !!playerId),
      participantCtIds: allPcts
        .filter((pct) => isPlayerCtValidForMatch(pct, row.createdAt))
        .map(({ ctId }) => ctId),
    };
  } catch {
    return buildFallback();
  }
}
