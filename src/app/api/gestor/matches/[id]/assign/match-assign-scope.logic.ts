import { prisma } from '@/lib/prisma';

export interface AssignTargetMatch {
  ctId: string | null;
  createdByUserId: string | null;
  visibility?: string | null;
  participantPlayerIds?: string[];
}

export function buildAssignTargetScope(match: {
  ctId: string | null;
  createdByUserId: string | null;
  visibility?: string | null;
  player1Id?: string | null;
  player2Id?: string | null;
  player1PartnerId?: string | null;
  player2PartnerId?: string | null;
  sourceMatch?: { ctId: string | null; createdByUserId: string | null; visibility?: string | null } | null;
}): AssignTargetMatch {
  const base = match.sourceMatch ?? match;
  const participantPlayerIds = [
    match.player1Id, match.player2Id, match.player1PartnerId, match.player2PartnerId,
  ].filter((id): id is string => Boolean(id));
  return {
    ctId: base.ctId,
    createdByUserId: base.createdByUserId,
    visibility: base.visibility ?? match.visibility ?? null,
    participantPlayerIds,
  };
}

/**
 * Permite indicar treinador quando a partida-alvo pertence ao CT do gestor,
 * quando não tem CT (`null`) e o criador é membro/atleta ativo do CT, OU
 * quando não tem CT (`null`), não é `PRIVATE` e envolve atleta ativo do CT.
 * Nunca permite alterar partida pertencente a outro CT (isolamento multi-tenant).
 */
export async function canGestorAssignTargetMatch(
  target: AssignTargetMatch,
  ctId: string,
): Promise<boolean> {
  if (target.ctId === ctId) return true;
  if (target.ctId !== null) return false;

  const participantIds = target.participantPlayerIds ?? [];
  const checkParticipant = target.visibility !== 'PRIVATE' && participantIds.length > 0;

  const [membership, athleteLink, participantLink] = await Promise.all([
    target.createdByUserId && prisma.membership?.findFirst
      ? prisma.membership.findFirst({
          where: { userId: target.createdByUserId, ctId, status: 'ACTIVE' },
          select: { id: true },
        })
      : Promise.resolve(null),
    target.createdByUserId && prisma.playerCT?.findFirst
      ? prisma.playerCT.findFirst({
          where: { ctId, status: 'ACTIVE', player: { userId: target.createdByUserId } },
          select: { id: true },
        })
      : Promise.resolve(null),
    checkParticipant && prisma.playerCT?.findFirst
      ? prisma.playerCT.findFirst({
          where: { ctId, status: 'ACTIVE', playerId: { in: participantIds } },
          select: { id: true },
        })
      : Promise.resolve(null),
  ]);

  return Boolean(membership || athleteLink || participantLink);
}
