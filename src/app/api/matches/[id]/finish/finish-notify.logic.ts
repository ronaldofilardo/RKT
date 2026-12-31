import { prisma } from '@/lib/prisma';

/**
 * Marca avisos `ASSIGNED_TO_ANNOTATE` como lidos quando o treinador
 * designado finaliza/encerra a anotação vinculada ao cartaz.
 */
export async function markAllAssignedNotificationsRead(matchIds: string[]): Promise<void> {
  try {
    const validIds = Array.from(new Set(matchIds.filter(Boolean)));
    if (validIds.length === 0) return;
    const [coaches, matches] = await Promise.all([
      prisma.matchAssignedCoach.findMany({
        where: { matchId: { in: validIds } },
        select: { coachId: true },
      }),
      prisma.match.findMany({
        where: { id: { in: validIds }, assignedCoachId: { not: null } },
        select: { assignedCoachId: true },
      }),
    ]);
    const recipientIds = Array.from(
      new Set([
        ...coaches.map((c) => c.coachId),
        ...matches.map((m) => m.assignedCoachId).filter((id): id is string => Boolean(id)),
      ]),
    );
    if (recipientIds.length === 0) return;
    const assigned = await prisma.notification.findMany({
      where: {
        recipientId: { in: recipientIds },
        type: 'ASSIGNED_TO_ANNOTATE',
        readAt: null,
      },
    });
    const toMark = assigned.filter((n) => {
      const payload = n.payload as { matchId?: string; templateId?: string } | null;
      return validIds.includes(payload?.matchId ?? '') || validIds.includes(payload?.templateId ?? '');
    });
    if (toMark.length > 0) {
      await prisma.notification.updateMany({
        where: { id: { in: toMark.map((n) => n.id) } },
        data: { readAt: new Date() },
      });
    }
  } catch {
    // Não falha o encerramento da partida por erro ao desmarcar avisos.
  }
}

export async function markAssignedNotificationsRead(
  userId: string,
  matchId: string,
  sourceMatchId?: string | null,
): Promise<void> {
  try {
    const matchIds = [matchId, sourceMatchId].filter(Boolean) as string[];
    const assigned = await prisma.notification.findMany({
      where: {
        recipientId: userId,
        type: 'ASSIGNED_TO_ANNOTATE',
        readAt: null,
      },
    });
    const toMark = assigned.filter(
      (n) =>
        matchIds.includes((n.payload as { matchId?: string; templateId?: string })?.matchId ?? '') ||
        matchIds.includes((n.payload as { matchId?: string; templateId?: string })?.templateId ?? ''),
    );
    if (toMark.length > 0) {
      await prisma.notification.updateMany({
        where: { id: { in: toMark.map((n) => n.id) } },
        data: { readAt: new Date() },
      });
    }
  } catch {
    // Não falha o encerramento da partida por erro ao desmarcar aviso.
  }
}

