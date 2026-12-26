import type { Prisma } from '@prisma/client';

/**
 * Notifica todos os GESTORes ativos das academias e treinadores com vínculo
 * ativo quando um atleta menor fica sem responsável legal.
 */
export async function notifyMinorWithoutGuardian(
  tx: Prisma.TransactionClient,
  input: { playerId: string; playerName: string; handoffInviteId: string | null },
  now: Date = new Date(),
): Promise<number> {
  const [clubLinks, coachLinks] = await Promise.all([
    tx.playerCT.findMany({
      where: { playerId: input.playerId, status: 'ACTIVE' },
      select: { ctId: true },
    }),
    tx.coachAthleteLink.findMany({
      where: { playerId: input.playerId, status: 'ACTIVE' },
      select: { coachUserId: true },
    }),
  ]);

  const ctIds = clubLinks.map((c) => c.ctId);
  const managers = ctIds.length > 0
    ? await tx.membership.findMany({
        where: { ctId: { in: ctIds }, kind: 'GESTOR', status: 'ACTIVE' },
        select: { userId: true },
      })
    : [];

  const recipientIds = Array.from(
    new Set([
      ...managers.map((m) => m.userId),
      ...coachLinks.map((c) => c.coachUserId),
    ]),
  );

  if (recipientIds.length === 0) return 0;

  await tx.notification.createMany({
    data: recipientIds.map((recipientId) => ({
      recipientId,
      type: 'MINOR_WITHOUT_GUARDIAN',
      payload: {
        playerId: input.playerId,
        playerName: input.playerName,
        handoffInvited: Boolean(input.handoffInviteId),
        occurredAt: now.toISOString(),
      },
    })),
  });

  return recipientIds.length;
}
