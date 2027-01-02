import { prisma } from '@/lib/prisma';
import type { Notification } from '@prisma/client';
import type { DerivedMatchRow, TargetMatchRow } from './assigned-enrich.logic';
import {
  collectNotificationTargetIds,
  indexDerivedMatches,
  markFinishedNotificationsRead,
  partitionAssignedNotifications,
} from './assigned-filter-helpers.logic';

export async function filterActiveAssignedNotifications(
  notifications: Notification[],
  userId: string,
  activeContextId?: string | null,
): Promise<Notification[]> {
  if (activeContextId === 'PARTICULAR') return [];
  if (notifications.length === 0 || !prisma?.match?.findMany) return notifications;

  const targetIds = collectNotificationTargetIds(notifications);
  if (targetIds.length === 0) return notifications;

  const [matches, derivedMatches] = await Promise.all([
    prisma.match.findMany({
      where: { id: { in: targetIds }, deletedAt: null },
      select: {
        id: true, state: true, ctId: true, isTemplate: true, isPublicTemplate: true,
        createdByUserId: true, format: true, scoreState: true,
        player1Partner: { select: { name: true } },
        player2Partner: { select: { name: true } },
      },
    }),
    prisma.match.findMany({
      where: { sourceMatchId: { in: targetIds }, createdByUserId: userId, deletedAt: null },
      select: { id: true, sourceMatchId: true, state: true, format: true, scoreState: true },
    }),
  ]);

  const matchById = new Map((matches ?? []).map((m) => [m.id, m as unknown as TargetMatchRow]));
  const ignoreCtFilter = !activeContextId || activeContextId === 'RESPONSAVEL';
  const activeMatchIds = new Set(
    (matches ?? [])
      .filter((m) => m.state === 'SCHEDULED' || m.state === 'IN_PROGRESS')
      .filter((m) => ignoreCtFilter || m.ctId === activeContextId)
      .map((m) => m.id),
  );
  const { userFinishedSourceIds, activeDerivedBySource } = indexDerivedMatches(
    (derivedMatches ?? []) as unknown as DerivedMatchRow[],
  );

  const { active, finishedIds } = partitionAssignedNotifications({
    notifications, matchById, activeMatchIds, userFinishedSourceIds, activeDerivedBySource, userId, activeContextId,
  });
  await markFinishedNotificationsRead(finishedIds);
  return active;
}
