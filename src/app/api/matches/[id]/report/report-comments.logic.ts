import { prisma } from '@/lib/prisma';
import { findAbandonedSessionSnapshot } from '@/services/matchService';

export async function fetchReportComments(matchId: string, canViewComments: boolean) {
  if (!canViewComments) return [];
  return prisma.matchComment.findMany({
    where: { matchId, deletedAt: null },
    select: {
      id: true,
      content: true,
      category: true,
      author: { select: { name: true } },
      createdAt: true,
      audioNoteDuration: true,
    },
    orderBy: { createdAt: 'asc' },
  });
}

export async function resolveReportScoreState(
  matchId: string,
  matchScoreState: unknown,
): Promise<unknown> {
  if (matchScoreState) return matchScoreState;
  const abandonedSession = await findAbandonedSessionSnapshot(matchId);
  if (!abandonedSession?.matchStateSnapshot) return null;
  try {
    return JSON.parse(abandonedSession.matchStateSnapshot);
  } catch {
    return null;
  }
}
