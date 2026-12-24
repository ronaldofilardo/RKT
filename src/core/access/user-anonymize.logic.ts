import { prisma } from '@/lib/prisma';

export interface AnonymizeResult {
  userId: string;
  playerId?: string | null;
  thirdPartyMatchesCount: number;
}

/**
 * Anonimiza dados civis de User e Player vinculado (Art. 18 LGPD e B.2 cl. 7.2-7.3).
 * Preserva registros de partidas de terceiros: apenas ofusca os dados pessoais
 * do titular, encerrando seus acessos e vínculos ativos.
 */
export async function anonymizeUserAndPlayer(userId: string): Promise<AnonymizeResult> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, athleteProfile: { select: { id: true } } },
  });
  if (!user) throw new Error('USER_NOT_FOUND');

  const playerId = user.athleteProfile?.id ?? null;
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

  await prisma.$transaction([
    prisma.user.update({
      where: { id: userId },
      data: {
        name: 'Atleta Anonimizado',
        email: `anonymized_${userId}@rkt.internal`,
        cpf: null,
        isActive: false,
        canOperate: false,
      },
    }),
    prisma.membership.updateMany({
      where: { userId, status: 'ACTIVE' },
      data: { status: 'ENDED', endedAt: now },
    }),
    ...(prisma.matchComment?.updateMany
      ? [
          prisma.matchComment.updateMany({
            where: { authorId: userId, audioNote: { not: null } },
            data: { audioNote: null, audioNoteMime: null, audioNoteDuration: null },
          }),
        ]
      : []),
    ...(prisma.pointLog?.updateMany
      ? [
          prisma.pointLog.updateMany({
            where: { match: { createdByUserId: userId }, audioNote: { not: null } },
            data: { audioNote: null, audioNoteMime: null, audioNoteDuration: null },
          }),
        ]
      : []),
    ...(playerId
      ? [
          prisma.player.update({
            where: { id: playerId },
            data: {
              name: 'Atleta Anonimizado',
              email: null,
              cpf: null,
              birthDate: new Date(1900, 0, 1),
            },
          }),
        ]
      : []),
  ]);

  return { userId, playerId, thirdPartyMatchesCount };
}
