import { prisma } from '@/lib/prisma';
import type { Notification } from '@prisma/client';
import { enrichNotificationWithMatchPlayers } from '@/services/notification-payload.logic';
import { buildDerivedSummary, type DerivedMatchRow, type TargetMatchRow } from './assigned-enrich.logic';

function getNotificationTargetId(notif: Notification): string | undefined {
  const payload = (notif.payload ?? {}) as { matchId?: string; templateId?: string };
  return payload.templateId || payload.matchId;
}

export function collectNotificationTargetIds(notifications: Notification[]): string[] {
  return Array.from(new Set(notifications.map(getNotificationTargetId).filter(Boolean) as string[]));
}

export function indexDerivedMatches(derivedMatches: DerivedMatchRow[]) {
  const userFinishedSourceIds = new Set<string>();
  const activeDerivedBySource = new Map<string, DerivedMatchRow>();
  for (const d of derivedMatches) {
    if (!d.sourceMatchId) continue;
    if (d.state === 'FINISHED' || d.state === 'CANCELLED') userFinishedSourceIds.add(d.sourceMatchId);
    else if (d.state === 'IN_PROGRESS' || d.state === 'SCHEDULED') activeDerivedBySource.set(d.sourceMatchId, d);
  }
  return { userFinishedSourceIds, activeDerivedBySource };
}

export function partitionAssignedNotifications(params: {
  notifications: Notification[];
  matchById: Map<string, TargetMatchRow>;
  activeMatchIds: Set<string>;
  userFinishedSourceIds: Set<string>;
  activeDerivedBySource: Map<string, DerivedMatchRow>;
  userId: string;
  activeContextId?: string | null;
}): { active: Notification[]; finishedIds: string[] } {
  const {
    notifications, matchById, activeMatchIds, userFinishedSourceIds, activeDerivedBySource, userId, activeContextId,
  } = params;
  const active: Notification[] = [];
  const finishedIds: string[] = [];

  const enforceCt = Boolean(activeContextId && activeContextId !== 'RESPONSAVEL');
  for (const notif of notifications) {
    const targetId = getNotificationTargetId(notif);
    const matchRow = targetId ? matchById.get(targetId) : undefined;
    if (enforceCt && matchRow && matchRow.ctId !== activeContextId) continue;

    const isStillActive = !targetId || (activeMatchIds.has(targetId) && !userFinishedSourceIds.has(targetId));
    if (!isStillActive) {
      finishedIds.push(notif.id);
      continue;
    }
    const enriched = enrichNotificationWithMatchPlayers(notif, matchRow);
    const summary = buildDerivedSummary(matchRow, targetId ? activeDerivedBySource.get(targetId) : undefined, userId);
    active.push(summary ? { ...enriched, ...summary } as Notification : enriched);
  }
  return { active, finishedIds };
}

export async function markFinishedNotificationsRead(finishedIds: string[]): Promise<void> {
  if (finishedIds.length === 0 || !prisma?.notification?.updateMany) return;
  prisma.notification.updateMany({ where: { id: { in: finishedIds } }, data: { readAt: new Date() } }).catch(() => {});
}
