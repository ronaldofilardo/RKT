import { prisma } from '@/lib/prisma';

export async function ensureMajorityNotice(
  userId: string,
  player: { id: string; name: string },
  daysUntilMajority: number,
  adultOn: string,
): Promise<void> {
  const existing = await prisma.notification.findFirst({
    where: {
      recipientId: userId,
      type: 'GUARDIAN_MAJORITY_NOTICE_30D',
      payload: { path: ['playerId'], equals: player.id },
    },
    select: { id: true },
  });
  if (existing) return;

  await prisma.notification.create({
    data: {
      recipientId: userId,
      type: 'GUARDIAN_MAJORITY_NOTICE_30D',
      payload: {
        playerId: player.id,
        playerName: player.name,
        daysUntilMajority,
        adultOn,
        message: `${player.name} completará 18 anos em ${daysUntilMajority} dia(s). O acesso do responsável será encerrado automaticamente (B.3 cl. 7.2).`,
      },
    },
  });
}
