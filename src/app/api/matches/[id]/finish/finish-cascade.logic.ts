import { prisma } from '@/lib/prisma';
import { emitMatchEvent } from '@/lib/match-events';
import type { MatchFinishReason } from '@prisma/client';
import { markAllAssignedNotificationsRead } from './finish-notify.logic';
import type { FinishTargetMatch } from './finish-authority.logic';

export { resolveFinishAuthority, type FinishAuthority, type FinishTargetMatch } from './finish-authority.logic';

export async function cascadeFinishMatchGroup(params: {
  rootId: string;
  finishedMatchId: string;
  reason?: MatchFinishReason;
  note?: string;
}): Promise<string[]> {
  const { rootId, finishedMatchId, reason, note } = params;
  const now = new Date();
  const openMatches = await prisma.match.findMany({
    where: {
      deletedAt: null,
      state: { in: ['SCHEDULED', 'IN_PROGRESS'] },
      OR: [{ id: rootId }, { sourceMatchId: rootId }],
    },
    select: { id: true },
  });

  const siblingIds = openMatches.map((m) => m.id).filter((mid) => mid !== finishedMatchId);
  const allIds = Array.from(new Set([finishedMatchId, rootId, ...siblingIds]));

  if (siblingIds.length > 0) {
    await prisma.match.updateMany({
      where: { id: { in: siblingIds }, state: { in: ['SCHEDULED', 'IN_PROGRESS'] } },
      data: {
        state: 'FINISHED',
        finishedAt: now,
        finishReason: reason ?? 'OUTRO',
        finishNote: note ?? 'Encerrada pelo gestor/criador',
      },
    });
  }

  await prisma.matchAnnotationSession.updateMany({
    where: {
      matchId: { in: allIds },
      OR: [{ isActive: true }, { status: 'IN_PROGRESS' }],
    },
    data: { status: 'COMPLETED', isActive: false, endedAt: now },
  });

  for (const mid of siblingIds) {
    emitMatchEvent(mid, 'state_changed', { action: 'match_finished' });
  }
  await markAllAssignedNotificationsRead(allIds);
  return siblingIds;
}

export async function finishRootOrTemplateAndCascade(params: {
  match: FinishTargetMatch;
  reason?: MatchFinishReason;
  note?: string;
}): Promise<string[]> {
  const { match, reason, note } = params;
  const rootId = match.sourceMatchId ?? match.id;
  if (match.state === 'SCHEDULED' || match.state === 'IN_PROGRESS') {
    await prisma.match.updateMany({
      where: { id: match.id, state: { in: ['SCHEDULED', 'IN_PROGRESS'] } },
      data: {
        state: 'FINISHED',
        finishedAt: new Date(),
        finishReason: reason ?? 'OUTRO',
        finishNote: note ?? 'Encerrada pelo gestor/criador',
      },
    });
    emitMatchEvent(match.id, 'state_changed', { action: 'match_finished' });
  }
  return cascadeFinishMatchGroup({ rootId, finishedMatchId: match.id, reason, note });
}
