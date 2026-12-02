import { prisma } from '@/lib/prisma';
import { isMinor } from '@/core/access/age';

export interface PreLinkSummaryResult {
  totalMatches: number;
  wins: number;
  losses: number;
  winRate: number;
  since: string;
}

export async function resolveActiveLinkSince(actorUserId: string, playerId: string): Promise<Date | null> {
  const [coachLink, staffCts] = await Promise.all([
    prisma.coachAthleteLink.findFirst({
      where: { coachUserId: actorUserId, playerId, status: 'ACTIVE' },
      select: { respondedAt: true, requestedAt: true },
    }),
    prisma.membership.findMany({
      where: { userId: actorUserId, kind: { in: ['GESTOR', 'TREINADOR'] }, status: 'ACTIVE', ctId: { not: null } },
      select: { ctId: true },
    }),
  ]);
  if (coachLink) return coachLink.respondedAt ?? coachLink.requestedAt;

  const ctIds = staffCts.map((m) => m.ctId).filter((id): id is string => Boolean(id));
  if (ctIds.length === 0) return null;

  const playerCt = await prisma.playerCT.findFirst({
    where: { playerId, ctId: { in: ctIds }, status: 'ACTIVE' },
    orderBy: { since: 'asc' },
    select: { since: true },
  });
  return playerCt?.since ?? null;
}

export async function computePreLinkSummary(playerId: string, since: Date): Promise<PreLinkSummaryResult> {
  const matches = await prisma.match.findMany({
    where: {
      deletedAt: null,
      isTemplate: false,
      state: 'FINISHED',
      createdAt: { lt: since },
      OR: [
        { player1Id: playerId },
        { player2Id: playerId },
        { player1PartnerId: playerId },
        { player2PartnerId: playerId },
      ],
    },
    select: { id: true, winnerId: true, player1Id: true, player1PartnerId: true, player2Id: true, player2PartnerId: true },
  });

  let wins = 0;
  for (const m of matches) {
    if (!m.winnerId) continue;
    const isTeam1Win = m.winnerId === m.player1Id && (m.player1Id === playerId || m.player1PartnerId === playerId);
    const isTeam2Win = m.winnerId === m.player2Id && (m.player2Id === playerId || m.player2PartnerId === playerId);
    if (isTeam1Win || isTeam2Win) wins += 1;
  }
  const totalMatches = matches.length;
  const losses = totalMatches - wins;
  const winRate = totalMatches > 0 ? Math.round((wins / totalMatches) * 100) : 0;
  return { totalMatches, wins, losses, winRate, since: since.toISOString() };
}

export async function checkMinorDataConsent(playerId: string, birthDate: Date | null): Promise<boolean> {
  if (!isMinor(birthDate)) return true;
  const consent = await prisma.consentRecord.findFirst({
    where: { playerId, purpose: 'DATA', revokedAt: null },
    select: { id: true },
  });
  return Boolean(consent);
}
