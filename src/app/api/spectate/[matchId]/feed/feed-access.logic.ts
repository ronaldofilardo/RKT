import type { MatchAccess } from '@/core/access';
import { prisma } from '@/lib/prisma';

/** Carrega os dados mínimos da partida para avaliação de permissão de leitura no feed. */
export async function resolveMatchAccess(matchId: string): Promise<MatchAccess | null> {
  const match = await prisma.match.findUnique({
    where: { id: matchId },
    select: {
      createdByUserId: true,
      ctId: true,
      player1Id: true,
      player2Id: true,
      player1PartnerId: true,
      player2PartnerId: true,
      isTemplate: true,
      isOfficialClubAnnotation: true,
      visibility: true,
      annotationSessions: { where: { isActive: true }, select: { annotatorUserId: true } },
      player1: { select: { playerCts: { where: { status: 'ACTIVE' }, select: { ctId: true } } } },
      player2: { select: { playerCts: { where: { status: 'ACTIVE' }, select: { ctId: true } } } },
      player1Partner: { select: { playerCts: { where: { status: 'ACTIVE' }, select: { ctId: true } } } },
      player2Partner: { select: { playerCts: { where: { status: 'ACTIVE' }, select: { ctId: true } } } },
    },
  });
  if (!match) return null;

  const participantPlayerIds = [
    match.player1Id,
    match.player2Id,
    match.player1PartnerId,
    match.player2PartnerId,
  ].filter((id): id is string => Boolean(id));

  return {
    createdByUserId: match.createdByUserId,
    ctId: match.ctId,
    isTemplate: Boolean(match.isTemplate),
    isOfficialClubAnnotation: Boolean(match.isOfficialClubAnnotation),
    visibility: match.visibility,
    annotatorUserIds: match.annotationSessions.map((s) => s.annotatorUserId),
    participantPlayerIds,
    participantCtIds: [match.player1, match.player2, match.player1Partner, match.player2Partner].flatMap(
      (p) => p?.playerCts?.map(({ ctId }) => ctId) ?? [],
    ),
  };
}
