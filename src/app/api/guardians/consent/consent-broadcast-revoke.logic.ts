import type { Prisma } from '@prisma/client';

type Tx = Prisma.TransactionClient;

/**
 * Cascata ECA Digital ao revogar consentimento `BROADCAST`:
 * - revoga links de compartilhamento e espectadores ativos das partidas do menor;
 * - rebaixa visibilidade `PUBLIC`/`CIRCLE` para `PRIVATE` e `eventScope: PUBLIC` para `PRIVATE_PERSONAL`.
 */
export async function cascadeRevokeBroadcastForMinor(
  tx: Tx,
  playerId: string,
  now: Date,
): Promise<number> {
  if (typeof tx.match?.findMany !== 'function') return 0;

  const matches = await tx.match.findMany({
    where: {
      deletedAt: null,
      OR: [
        { player1Id: playerId },
        { player2Id: playerId },
        { player1PartnerId: playerId },
        { player2PartnerId: playerId },
      ],
    },
    select: { id: true },
  });
  if (matches.length === 0) return 0;

  const matchIds = matches.map((m) => m.id);
  if (typeof tx.matchShareLink?.updateMany === 'function') {
    await tx.matchShareLink.updateMany({
      where: { matchId: { in: matchIds }, revokedAt: null },
      data: { revokedAt: now },
    });
  }
  if (typeof tx.matchSpectator?.updateMany === 'function') {
    await tx.matchSpectator.updateMany({
      where: { matchId: { in: matchIds }, revokedAt: null },
      data: { revokedAt: now },
    });
  }
  await tx.match.updateMany({
    where: {
      id: { in: matchIds },
      visibility: { in: ['PUBLIC', 'CIRCLE'] },
    },
    data: { visibility: 'PRIVATE' },
  });
  await tx.match.updateMany({
    where: {
      id: { in: matchIds },
      eventScope: 'PUBLIC',
    },
    data: { eventScope: 'PRIVATE_PERSONAL', isPublicTemplate: false },
  });
  return matchIds.length;
}
