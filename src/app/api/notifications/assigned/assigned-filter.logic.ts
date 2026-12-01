import { prisma } from '@/lib/prisma';
import type { Notification } from '@prisma/client';
import { enrichNotificationWithMatchPlayers } from '@/services/notification-payload.logic';

export async function filterActiveAssignedNotifications(
  notifications: Notification[],
  userId: string,
  activeContextId?: string | null,
): Promise<Notification[]> {
  if (activeContextId === 'PARTICULAR') return [];
  if (notifications.length === 0 || !prisma?.match?.findMany) return notifications;

  const targetIds = Array.from(
    new Set(
      notifications
        .map((n) => {
          const p = (n.payload ?? {}) as { matchId?: string; templateId?: string };
          return p.templateId || p.matchId;
        })
        .filter(Boolean) as string[],
    ),
  );

  if (targetIds.length === 0) return notifications;

  const [matches, derivedFinished] = await Promise.all([
    prisma.match.findMany({
      where: { id: { in: targetIds }, deletedAt: null },
      select: {
        id: true, state: true, ctId: true,
        player1Partner: { select: { name: true } },
        player2Partner: { select: { name: true } },
      },
    }),
    prisma.match.findMany({
      where: {
        sourceMatchId: { in: targetIds },
        createdByUserId: userId,
        deletedAt: null,
        state: { in: ['FINISHED', 'CANCELLED'] },
      },
      select: { sourceMatchId: true },
    }),
  ]);

  const matchById = new Map((matches ?? []).map((m) => [m.id, m]));
  const activeMatchIds = new Set(
    (matches ?? [])
      .filter((m) => m.state === 'SCHEDULED' || m.state === 'IN_PROGRESS')
      .filter((m) => !activeContextId || m.ctId === activeContextId)
      .map((m) => m.id),
  );

  const userFinishedSourceIds = new Set(
    (derivedFinished ?? []).map((d) => d.sourceMatchId).filter(Boolean) as string[],
  );

  const active: Notification[] = [];
  const finishedIds: string[] = [];

  for (const notif of notifications) {
    const p = (notif.payload ?? {}) as { matchId?: string; templateId?: string };
    const targetId = p.templateId || p.matchId;
    const matchRow = targetId ? matchById.get(targetId) : undefined;
    const isOtherCt = Boolean(activeContextId && matchRow && matchRow.ctId !== activeContextId);

    if (isOtherCt) {
      continue;
    }
    if (!targetId || (activeMatchIds.has(targetId) && !userFinishedSourceIds.has(targetId))) {
      active.push(enrichNotificationWithMatchPlayers(notif, matchRow));
    } else {
      finishedIds.push(notif.id);
    }
  }

  if (finishedIds.length > 0 && prisma?.notification?.updateMany) {
    prisma.notification
      .updateMany({
        where: { id: { in: finishedIds } },
        data: { readAt: new Date() },
      })
      .catch(() => {});
  }

  return active;
}
