import { prisma } from '@/lib/prisma';
import { writeAuditLog } from './audit-log.service';

export async function mergePlayers({
  sourceId,
  targetId,
  actorUserId,
}: {
  sourceId: string;
  targetId: string;
  actorUserId: string;
}) {
  if (sourceId === targetId) {
    throw new Error('SAME_PLAYER');
  }

  const source = await prisma.player.findUnique({ where: { id: sourceId } });
  const target = await prisma.player.findUnique({ where: { id: targetId } });
  if (!source || !target) {
    throw new Error('PLAYER_NOT_FOUND');
  }
  if (source.mergedIntoId) {
    throw new Error('ALREADY_MERGED');
  }

  await prisma.$transaction(async (tx) => {
    await tx.match.updateMany({ where: { player1Id: sourceId }, data: { player1Id: targetId } });
    await tx.match.updateMany({ where: { player2Id: sourceId }, data: { player2Id: targetId } });
    await tx.match.updateMany({ where: { player1PartnerId: sourceId }, data: { player1PartnerId: targetId } });
    await tx.match.updateMany({ where: { player2PartnerId: sourceId }, data: { player2PartnerId: targetId } });
    await tx.playerCT.updateMany({ where: { playerId: sourceId }, data: { playerId: targetId } });
    await tx.player.update({ where: { id: sourceId }, data: { mergedIntoId: targetId } });
    await writeAuditLog(
      {
        actorUserId,
        action: 'player:merge',
        resourceType: 'Player',
        resourceId: targetId,
        meta: { sourceId, targetId, sourceName: source.name, targetName: target.name },
      },
      tx,
    );
  });

  return { sourceId, targetId, mergedIntoId: targetId };
}
