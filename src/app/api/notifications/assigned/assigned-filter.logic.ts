import { prisma } from '@/lib/prisma';
import type { Notification } from '@prisma/client';
import { enrichNotificationWithMatchPlayers } from '@/services/notification-payload.logic';
import { buildDerivedSummary, type DerivedMatchRow, type TargetMatchRow } from './assigned-enrich.logic';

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
  const activeMatchIds = new Set(
    (matches ?? [])
      .filter((m) => m.state === 'SCHEDULED' || m.state === 'IN_PROGRESS')
      .filter((m) => !activeContextId || m.ctId === activeContextId)
      .map((m) => m.id),
  );

  const userFinishedSourceIds = new Set<string>();
  const activeDerivedBySource = new Map<string, DerivedMatchRow>();
  for (const d of (derivedMatches ?? []) as unknown as DerivedMatchRow[]) {
    if (!d.sourceMatchId) continue;
    if (d.state === 'FINISHED' || d.state === 'CANCELLED') userFinishedSourceIds.add(d.sourceMatchId);
    else if (d.state === 'IN_PROGRESS' || d.state === 'SCHEDULED') activeDerivedBySource.set(d.sourceMatchId, d);
  }

  const active: Notification[] = [];
  const finishedIds: string[] = [];
  for (const notif of notifications) {
    const p = (notif.payload ?? {}) as { matchId?: string; templateId?: string };
    const targetId = p.templateId || p.matchId;
    const matchRow = targetId ? matchById.get(targetId) : undefined;
    if (activeContextId && matchRow && matchRow.ctId !== activeContextId) continue;

    if (!targetId || (activeMatchIds.has(targetId) && !userFinishedSourceIds.has(targetId))) {
      const enriched = enrichNotificationWithMatchPlayers(notif, matchRow);
      const summary = buildDerivedSummary(matchRow, targetId ? activeDerivedBySource.get(targetId) : undefined, userId);
      active.push(summary ? { ...enriched, ...summary } as Notification : enriched);
    } else {
      finishedIds.push(notif.id);
    }
  }

  if (finishedIds.length > 0 && prisma?.notification?.updateMany) {
    prisma.notification.updateMany({ where: { id: { in: finishedIds } }, data: { readAt: new Date() } }).catch(() => {});
  }
  return active;
}
