import { prisma } from '@/lib/prisma';
import type { Notification } from '@prisma/client';
import { enrichNotificationWithMatchPlayers } from '@/services/notification-payload.logic';

function extractTargetId(notif: Notification): string | undefined {
  const payload = (notif.payload ?? {}) as { matchId?: string; templateId?: string };
  return payload.templateId || payload.matchId;
}

function partitionScheduledNotifications(
  notifications: Notification[],
  activeMatchIds: Set<string>,
  userFinishedSourceIds: Set<string>,
  matchById: Map<string, { id: string; state: string; player1Partner?: { name: string } | null; player2Partner?: { name: string } | null }>,
) {
  const active: Notification[] = [];
  const finishedIds: string[] = [];
  for (const notif of notifications) {
    const targetId = extractTargetId(notif);
    if (!targetId || (activeMatchIds.has(targetId) && !userFinishedSourceIds.has(targetId))) {
      active.push(enrichNotificationWithMatchPlayers(notif, targetId ? matchById.get(targetId) : undefined));
    } else {
      finishedIds.push(notif.id);
    }
  }
  return { active, finishedIds };
}

export async function filterActiveExistingScheduledNotifs(
  notifications: Notification[],
  userId: string,
): Promise<Notification[]> {
  if (notifications.length === 0 || !prisma?.match?.findMany) return notifications;
  const targetIds = Array.from(new Set(notifications.map(extractTargetId).filter(Boolean) as string[]));
  if (targetIds.length === 0) return notifications;

  const [matches, derivedFinished] = await Promise.all([
    prisma.match.findMany({
      where: { id: { in: targetIds }, deletedAt: null },
      select: { id: true, state: true, player1Partner: { select: { name: true } }, player2Partner: { select: { name: true } } },
    }),
    prisma.match.findMany({
      where: { sourceMatchId: { in: targetIds }, createdByUserId: userId, deletedAt: null, state: { in: ['FINISHED', 'CANCELLED'] } },
      select: { sourceMatchId: true },
    }),
  ]);

  const matchList = matches ?? [];
  const matchById = new Map(matchList.map((m) => [m.id, m]));
  const activeMatchIds = new Set(matchList.filter((m) => m.state === 'SCHEDULED' || m.state === 'IN_PROGRESS').map((m) => m.id));
  const userFinishedSourceIds = new Set((derivedFinished ?? []).map((d) => d.sourceMatchId).filter(Boolean) as string[]);
  const { active, finishedIds } = partitionScheduledNotifications(notifications, activeMatchIds, userFinishedSourceIds, matchById);

  if (finishedIds.length > 0 && prisma?.notification?.updateMany) {
    prisma.notification.updateMany({ where: { id: { in: finishedIds } }, data: { readAt: new Date() } }).catch(() => {});
  }
  return active;
}

export async function findUserFinishedDerivedMatchIds(candidateMatchIds: string[], userId: string): Promise<Set<string>> {
  if (candidateMatchIds.length === 0 || !prisma?.match?.findMany) return new Set();
  const finished = (await prisma.match.findMany({
    where: { sourceMatchId: { in: candidateMatchIds }, createdByUserId: userId, deletedAt: null, state: { in: ['FINISHED', 'CANCELLED'] } },
    select: { sourceMatchId: true },
  })) ?? [];
  return new Set(finished.map((d) => d.sourceMatchId).filter(Boolean) as string[]);
}
