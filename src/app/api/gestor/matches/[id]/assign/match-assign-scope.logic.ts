import { prisma } from '@/lib/prisma';

const PRIVATE_OR_CIRCLE_SCOPES = new Set([
  'PRIVATE_PERSONAL',
  'PRIVATE_CLUB',
  'PRIVATE_COACH',
  'PRIVATE_PLAYERS',
]);

export interface AssignTargetMatch {
  ctId: string | null;
  createdByUserId: string | null;
  visibility?: string | null;
  eventScope?: string | null;
  participantPlayerIds?: string[];
}

export function isPrivateOrCircleMatch(target: AssignTargetMatch): boolean {
  if (target.visibility === 'PUBLIC' || target.eventScope === 'PUBLIC') return false;
  if (target.visibility === 'PRIVATE' || target.visibility === 'CIRCLE') return true;
  if (target.eventScope && PRIVATE_OR_CIRCLE_SCOPES.has(target.eventScope)) return true;
  return false;
}

export function buildAssignTargetScope(match: {
  ctId: string | null;
  createdByUserId: string | null;
  visibility?: string | null;
  eventScope?: string | null;
  player1Id?: string | null;
  player2Id?: string | null;
  player1PartnerId?: string | null;
  player2PartnerId?: string | null;
  sourceMatch?: {
    ctId: string | null;
    createdByUserId: string | null;
    visibility?: string | null;
    eventScope?: string | null;
  } | null;
}): AssignTargetMatch {
  const base = match.sourceMatch ?? match;
  const participantPlayerIds = [
    match.player1Id, match.player2Id, match.player1PartnerId, match.player2PartnerId,
  ].filter((id): id is string => Boolean(id));
  return {
    ctId: base.ctId,
    createdByUserId: base.createdByUserId,
    visibility: base.visibility ?? match.visibility ?? null,
    eventScope: base.eventScope ?? match.eventScope ?? null,
    participantPlayerIds,
  };
}

/**
 * Em partidas PRIVATE ou CIRCLE (D1.B), somente o gestor criador da partida do CT pode designar.
 * Em PUBLIC (ou sem escopo informado), permite CT do gestor ou partida externa envolvendo membro/atleta do CT.
 * Nunca permite alterar partida pertencente a outro CT (isolamento multi-tenant).
 */
export async function canGestorAssignTargetMatch(
  target: AssignTargetMatch,
  ctId: string,
  actorUserId?: string | null,
): Promise<boolean> {
  if (isPrivateOrCircleMatch(target)) {
    return target.ctId === ctId && Boolean(actorUserId && target.createdByUserId === actorUserId);
  }
  if (target.ctId === ctId) return true;
  if (target.ctId !== null) return false;

  const participantIds = target.participantPlayerIds ?? [];
  const checkParticipant = participantIds.length > 0;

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
