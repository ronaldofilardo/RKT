import { Prisma } from '@prisma/client';
import {
  replacePlayerIdDeep,
  replacePlayerIdInJsonString,
} from '@/core/athlete/rewrite-match-player-id';

/**
 * Reescreve referências a `sourceId` em PointLog (winnerId, serverId, annotations),
 * MatchScoreEdit (snapshots JSON) e MatchAnnotationSession (snapshots string JSON).
 */
export async function rewriteMatchArtifactsPlayerId(
  tx: Prisma.TransactionClient,
  matchIds: string[],
  sourceId: string,
  targetId: string,
): Promise<void> {
  if (matchIds.length === 0) return;
  await tx.pointLog.updateMany({ where: { matchId: { in: matchIds }, winnerId: sourceId }, data: { winnerId: targetId } });
  await tx.pointLog.updateMany({ where: { matchId: { in: matchIds }, serverId: sourceId }, data: { serverId: targetId } });

  const annotatedPoints = await tx.pointLog.findMany({
    where: { matchId: { in: matchIds }, annotations: { not: Prisma.AnyNull } },
    select: { id: true, annotations: true },
  });
  for (const pt of annotatedPoints) {
    const nextAnn = replacePlayerIdDeep(pt.annotations, sourceId, targetId);
    if (nextAnn.changed) {
      await tx.pointLog.update({
        where: { id: pt.id },
        data: { annotations: nextAnn.value as Prisma.InputJsonValue },
      });
    }
  }

  const scoreEdits = await tx.matchScoreEdit.findMany({
    where: { matchId: { in: matchIds } },
    select: { id: true, previousScoreState: true, newScoreState: true },
  });
  for (const edit of scoreEdits) {
    const prev = replacePlayerIdDeep(edit.previousScoreState, sourceId, targetId);
    const next = replacePlayerIdDeep(edit.newScoreState, sourceId, targetId);
    if (prev.changed || next.changed) {
      await tx.matchScoreEdit.update({
        where: { id: edit.id },
        data: {
          ...(prev.changed ? { previousScoreState: prev.value as Prisma.InputJsonValue } : {}),
          ...(next.changed ? { newScoreState: next.value as Prisma.InputJsonValue } : {}),
        },
      });
    }
  }

  const sessions = await tx.matchAnnotationSession.findMany({
    where: { matchId: { in: matchIds } },
    select: { id: true, matchStateSnapshot: true, finalStateSnapshot: true },
  });
  for (const s of sessions) {
    const snap = replacePlayerIdInJsonString(s.matchStateSnapshot, sourceId, targetId);
    const fin = replacePlayerIdInJsonString(s.finalStateSnapshot, sourceId, targetId);
    if (snap.changed || fin.changed) {
      await tx.matchAnnotationSession.update({
        where: { id: s.id },
        data: {
          ...(snap.changed ? { matchStateSnapshot: snap.value } : {}),
          ...(fin.changed ? { finalStateSnapshot: fin.value } : {}),
        },
      });
    }
  }
}
