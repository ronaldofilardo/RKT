import { prisma } from '@/lib/prisma';
import {
  buildLoginAttemptCleanupWhere,
  buildPlayerAnonymizeData,
  buildUserAnonymizeData,
} from './user-anonymize-fields.logic';
import { buildUserAnonymizeLinkOps } from './user-anonymize-links.logic';

export interface AnonymizeResult {
  userId: string;
  playerId?: string | null;
  thirdPartyMatchesCount: number;
  deferredInProgress?: boolean;
}

export async function hasUserInProgressMatch(
  userId: string,
  playerId: string | null,
): Promise<boolean> {
  const playerClause = playerId
    ? [
        { player1Id: playerId },
        { player2Id: playerId },
        { player1PartnerId: playerId },
        { player2PartnerId: playerId },
      ]
    : [];
  const count = await prisma.match.count({
    where: {
      deletedAt: null,
      state: 'IN_PROGRESS',
      OR: [{ createdByUserId: userId }, ...playerClause],
    },
  });
  return count > 0;
}

/**
 * Anonimiza dados civis de User e Player vinculado (Art. 18 LGPD e B.2 cl. 7.2-7.3).
 * Preserva registros de partidas de terceiros e não sobrescreve birthDate de menores.
 */
export async function anonymizeUserAndPlayer(
  userId: string,
  options?: { deferIfInProgress?: boolean },
): Promise<AnonymizeResult> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      cpf: true,
      isActive: true,
      athleteProfile: { select: { id: true, birthDate: true } },
    },
  });
  if (!user) throw new Error('USER_NOT_FOUND');

  const playerId = user.athleteProfile?.id ?? null;
  if (!user.isActive && user.email?.startsWith(`anonymized_${userId}@`)) {
    return { userId, playerId, thirdPartyMatchesCount: 0 };
  }

  if (options?.deferIfInProgress && await hasUserInProgressMatch(userId, playerId)) {
    return { userId, playerId, thirdPartyMatchesCount: 0, deferredInProgress: true };
  }

  const now = new Date();
  const thirdPartyMatchesCount = playerId
    ? await prisma.match.count({
        where: {
          deletedAt: null,
          createdByUserId: { not: userId },
          OR: [
            { player1Id: playerId },
            { player2Id: playerId },
            { player1PartnerId: playerId },
            { player2PartnerId: playerId },
          ],
        },
      })
    : 0;

  const loginWhere = buildLoginAttemptCleanupWhere(user.email, user.cpf);
  const ops = [
    prisma.user.update({ where: { id: userId }, data: buildUserAnonymizeData(userId) }),
    ...buildUserAnonymizeLinkOps(userId, playerId, now),
    ...(playerId
      ? [prisma.player.update({ where: { id: playerId }, data: buildPlayerAnonymizeData(user.athleteProfile?.birthDate ?? null, now) })]
      : []),
    ...(typeof prisma.loginAttempt?.deleteMany === 'function' && Array.isArray(loginWhere.OR) && loginWhere.OR.length > 0
      ? [prisma.loginAttempt.deleteMany({ where: loginWhere })]
      : []),
  ];

  await prisma.$transaction(ops);
  return { userId, playerId, thirdPartyMatchesCount };
}
