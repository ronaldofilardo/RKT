import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { writeAuditLog } from './audit-log.service';
import { executeDeepPlayerMerge } from './player-deep-merge.logic';

export interface MergePlayersParams {
  sourceId: string;
  targetId: string;
  actorUserId: string;
  excludeClaimId?: string;
}

/**
 * Executa mesclagem profunda de dois Players dentro de uma transação já aberta,
 * com lock pessimista ordenado (`ORDER BY id ASC FOR UPDATE`) para evitar deadlocks.
 */
export async function mergePlayersInTx(
  tx: Prisma.TransactionClient,
  { sourceId, targetId, actorUserId, excludeClaimId }: MergePlayersParams,
) {
  if (sourceId === targetId) throw new Error('SAME_PLAYER');

  const orderedIds = [sourceId, targetId].sort();
  if (typeof tx.$queryRaw === 'function') {
    await tx.$queryRaw(
      Prisma.sql`SELECT id FROM "Player" WHERE id IN (${orderedIds[0]}, ${orderedIds[1]}) ORDER BY id ASC FOR UPDATE`,
    );
  }

  const source = await tx.player.findUnique({ where: { id: sourceId } });
  const target = await tx.player.findUnique({ where: { id: targetId } });
  if (!source || !target) throw new Error('PLAYER_NOT_FOUND');
  if (source.mergedIntoId) throw new Error('ALREADY_MERGED');
  if (target.mergedIntoId) throw new Error('TARGET_ALREADY_MERGED');

  const { rewrittenMatches } = await executeDeepPlayerMerge(tx, {
    sourceId, targetId, actorUserId, excludeClaimId,
  });

  await tx.player.update({
    where: { id: sourceId },
    data: { mergedIntoId: targetId, poolVisible: false },
  });

  await writeAuditLog(
    {
      actorUserId,
      action: 'player:merge',
      resourceType: 'Player',
      resourceId: targetId,
      meta: {
        sourceId, targetId, sourceName: source.name, targetName: target.name, rewrittenMatches,
      },
    },
    tx,
  );

  return { sourceId, targetId, mergedIntoId: targetId, rewrittenMatches };
}

export async function mergePlayers(params: MergePlayersParams) {
  if (params.sourceId === params.targetId) throw new Error('SAME_PLAYER');
  return prisma.$transaction((tx) => mergePlayersInTx(tx, params));
}
