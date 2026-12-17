import { prisma } from "@/lib/prisma";
import { recordMatchAudit } from "./match-audit.service";

export interface DeleteMatchOptions {
  type: 'soft' | 'hard';
  reason?: string;
  deletedBy?: string;
  allowFinishedSoftDelete?: boolean;
}

export async function deleteMatch(id: string, options: DeleteMatchOptions) {
  const match = await prisma.match.findFirst({
    where: { id, deletedAt: null },
    include: {
      pointLog: { select: { id: true } },
      annotationSessions: { select: { id: true } },
    },
  });

  if (!match) return { error: 'MATCH_NOT_FOUND' } as const;

  if (match.state === 'FINISHED' && (options.type === 'hard' || !options.allowFinishedSoftDelete)) {
    return {
      error: 'CANNOT_DELETE_FINISHED: Partidas finalizadas não podem ser excluídas permanentemente',
    } as const;
  }

  if (options.type === 'hard') {
    await prisma.$transaction([
      prisma.pointLog.deleteMany({ where: { matchId: id } }),
      prisma.matchAnnotationSession.deleteMany({ where: { matchId: id } }),
      prisma.match.delete({ where: { id } }),
    ]);
    await recordMatchAudit({
      action: 'MATCH_DELETED', matchId: id, actorUserId: options.deletedBy ?? null, ctId: match.ctId ?? null,
      meta: { previousState: match.state, deleteType: 'hard', reason: options.reason ?? null },
    });
    return {
      success: true,
      type: 'hard',
      stats: { points: match.pointLog.length, annotationSessions: match.annotationSessions.length },
    } as const;
  }

  const updateData: Record<string, unknown> = { deletedAt: new Date() };
  if (match.state !== 'FINISHED') updateData.state = 'CANCELLED';
  if (options.deletedBy) updateData.deletedBy = options.deletedBy;
  if (options.reason) updateData.finishNote = options.reason;

  await prisma.match.update({ where: { id }, data: updateData });
  await recordMatchAudit({
    action: 'MATCH_DELETED', matchId: id, actorUserId: options.deletedBy ?? null, ctId: match.ctId ?? null,
    meta: { previousState: match.state, deleteType: 'soft', reason: options.reason ?? null },
  });

  return {
    success: true,
    type: 'soft',
    stats: { points: match.pointLog.length, annotationSessions: match.annotationSessions.length },
  } as const;
}
