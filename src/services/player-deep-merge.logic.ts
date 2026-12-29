import type { Prisma } from '@prisma/client';
import {
  hasPlayerIdConflict,
  replacePlayerIdDeep,
} from '@/core/athlete/rewrite-match-player-id';
import { rewriteMatchArtifactsPlayerId } from './player-deep-merge-artifacts.logic';
import { migratePlayerLinks } from './player-merge-links.logic';

export interface DeepMergeTxInput {
  sourceId: string;
  targetId: string;
  actorUserId: string;
  excludeClaimId?: string;
}

function swap(val: string | null, sourceId: string, targetId: string): string | null {
  return val === sourceId ? targetId : val;
}

export async function executeDeepPlayerMerge(
  tx: Prisma.TransactionClient,
  { sourceId, targetId, actorUserId, excludeClaimId }: DeepMergeTxInput,
): Promise<{ rewrittenMatches: number }> {
  const matches = await tx.match.findMany({
    where: {
      OR: [
        { player1Id: sourceId },
        { player2Id: sourceId },
        { player1PartnerId: sourceId },
        { player2PartnerId: sourceId },
        { initialServerId: sourceId },
        { winnerId: sourceId },
      ],
    },
    select: {
      id: true, state: true, player1Id: true, player2Id: true,
      player1PartnerId: true, player2PartnerId: true, initialServerId: true, winnerId: true,
      doublesSetup: true, scoreState: true,
      annotationSessions: { where: { isActive: true }, select: { id: true }, take: 1 },
    },
  });

  for (const m of matches) {
    if (m.state === 'IN_PROGRESS' || m.annotationSessions.length > 0) {
      throw new Error('MERGE_MATCH_IN_PROGRESS');
    }
    if (hasPlayerIdConflict(m, sourceId, targetId)) {
      throw new Error('MERGE_SELF_COLLISION');
    }
  }

  for (const m of matches) {
    const nextDoubles = replacePlayerIdDeep(m.doublesSetup, sourceId, targetId);
    const nextScore = replacePlayerIdDeep(m.scoreState, sourceId, targetId);
    await tx.match.update({
      where: { id: m.id },
      data: {
        player1Id: swap(m.player1Id, sourceId, targetId) as string,
        player2Id: swap(m.player2Id, sourceId, targetId) as string,
        player1PartnerId: swap(m.player1PartnerId, sourceId, targetId),
        player2PartnerId: swap(m.player2PartnerId, sourceId, targetId),
        initialServerId: swap(m.initialServerId, sourceId, targetId),
        winnerId: swap(m.winnerId, sourceId, targetId),
        ...(nextDoubles.changed ? { doublesSetup: nextDoubles.value as Prisma.InputJsonValue } : {}),
        ...(nextScore.changed ? { scoreState: nextScore.value as Prisma.InputJsonValue } : {}),
        version: { increment: 1 },
      },
    });
  }

  await rewriteMatchArtifactsPlayerId(tx, matches.map((m) => m.id), sourceId, targetId);
  await migratePlayerLinks(tx, sourceId, targetId, actorUserId, excludeClaimId);
  return { rewrittenMatches: matches.length };
}
