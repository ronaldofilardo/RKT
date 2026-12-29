import { prisma } from '@/lib/prisma';
import { classifyLiveActivity, type MatchLiveActivity } from '@/core/match/live-activity-status.logic';

interface ActivityRowInput {
  id: string;
  state: string;
  isTemplate?: boolean;
  isPublicTemplate?: boolean;
  startedAt?: Date | string | null;
  createdAt?: Date | string | null;
  _count?: { pointLog?: number } | null;
}

export async function loadMatchesLiveActivity(
  rows: readonly ActivityRowInput[],
  nowMs: number = Date.now(),
): Promise<Map<string, MatchLiveActivity>> {
  const result = new Map<string, MatchLiveActivity>();
  const targets = rows.filter((r) => r.state === 'IN_PROGRESS' && !r.isTemplate && !r.isPublicTemplate);
  if (targets.length === 0) return result;

  const ids = targets.map((r) => r.id);
  const [pointGroups, sessions] = await Promise.all([
    prisma.pointLog?.groupBy
      ? prisma.pointLog.groupBy({
          by: ['matchId'],
          where: { matchId: { in: ids }, voidedAt: null },
          _max: { receivedAt: true },
        })
      : Promise.resolve([]),
    prisma.matchAnnotationSession?.findMany
      ? prisma.matchAnnotationSession.findMany({
          where: { matchId: { in: ids } },
          distinct: ['matchId'],
          orderBy: [{ matchId: 'asc' }, { isActive: 'desc' }, { updatedAt: 'desc' }],
          select: { matchId: true, isActive: true, lastHeartbeatAt: true, updatedAt: true },
        })
      : Promise.resolve([]),
  ]);

  const lastPointByMatch = new Map<string, Date | null>(
    pointGroups.map((g) => [g.matchId, g._max?.receivedAt ?? null]),
  );
  const sessionByMatch = new Map(sessions.map((s) => [s.matchId, s]));

  for (const row of targets) {
    const session = sessionByMatch.get(row.id);
    const activity = classifyLiveActivity({
      state: row.state,
      pointCount: row._count?.pointLog ?? 0,
      hasActiveSession: Boolean(session?.isActive),
      lastHeartbeatAt: session?.lastHeartbeatAt ?? null,
      lastPointReceivedAt: lastPointByMatch.get(row.id) ?? null,
      lastSessionChangeAt: session?.updatedAt ?? null,
      startedAt: row.startedAt ?? null,
      createdAt: row.createdAt ?? null,
      nowMs,
    });
    if (activity) result.set(row.id, activity);
  }
  return result;
}
