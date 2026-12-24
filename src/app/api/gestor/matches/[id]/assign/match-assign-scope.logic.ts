import { prisma } from '@/lib/prisma';

export interface AssignTargetMatch {
  ctId: string | null;
  createdByUserId: string | null;
}

/**
 * Permite indicar treinador quando a partida-alvo pertence ao CT do gestor
 * OU quando não tem CT (`null`) e o criador é membro/atleta ativo do CT.
 * Nunca permite alterar partida pertencente a outro CT (isolamento multi-tenant).
 */
export async function canGestorAssignTargetMatch(
  target: AssignTargetMatch,
  ctId: string,
): Promise<boolean> {
  if (target.ctId === ctId) return true;
  if (target.ctId !== null) return false;
  if (!target.createdByUserId) return false;

  const [membership, athleteLink] = await Promise.all([
    prisma.membership?.findFirst
      ? prisma.membership.findFirst({
          where: { userId: target.createdByUserId, ctId, status: 'ACTIVE' },
          select: { id: true },
        })
      : Promise.resolve(null),
    prisma.playerCT?.findFirst
      ? prisma.playerCT.findFirst({
          where: { ctId, status: 'ACTIVE', player: { userId: target.createdByUserId } },
          select: { id: true },
        })
      : Promise.resolve(null),
  ]);

  return Boolean(membership || athleteLink);
}
