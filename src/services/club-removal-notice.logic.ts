import { prisma } from '@/lib/prisma';
import { isMinor } from '@/core/access/age';

export type ClubExitNoticeKind = 'REMOVED_BY_GESTOR' | 'UNLINKED_APPROVED' | 'UNLINKED_AUTO_APPROVED';
export type ClubExitRole = 'ATHLETE' | 'COACH' | 'GUARDIAN';

export interface ClubRemovalNotice {
  notice: ClubExitNoticeKind;
  role: ClubExitRole;
  ctName: string;
  endedAt: string | null;
  isMinor: boolean;
}

const REASON_TO_NOTICE: Record<string, ClubExitNoticeKind> = {
  GESTOR_REMOVED: 'REMOVED_BY_GESTOR',
  SELF_UNLINK: 'UNLINKED_APPROVED',
  AUTO_APPROVED: 'UNLINKED_AUTO_APPROVED',
};

/**
 * Detecta se o usuário (atleta, treinador ou responsável) teve seu último vínculo
 * de clube encerrado e NÃO possui outro vínculo ativo nem plano pessoal ativo.
 */
export async function findClubRemovalNotice(
  userId: string,
  now: Date = new Date(),
): Promise<ClubRemovalNotice | null> {
  const [activeClubMembership, activePlayerCt, activeSub, lastEndedCoach, lastEndedAthlete, lastEndedDependent, player] =
    await Promise.all([
      prisma.membership.count({
        where: { userId, status: 'ACTIVE', kind: { in: ['GESTOR', 'TREINADOR'] }, ctId: { not: null } },
      }),
      prisma.playerCT.count({
        where: { status: 'ACTIVE', player: { userId } },
      }),
      prisma.subscription.count({
        where: { userId, ctId: null, playerId: null, status: { in: ['ACTIVE', 'TRIAL'] } },
      }),
      prisma.membership.findFirst({
        where: { userId, status: 'ENDED', kind: 'TREINADOR', ctId: { not: null } },
        orderBy: { endedAt: 'desc' },
        select: { endedAt: true, endedReason: true, ct: { select: { name: true } } },
      }),
      prisma.playerCT.findFirst({
        where: { status: 'ENDED', player: { userId } },
        orderBy: { endedAt: 'desc' },
        select: { endedAt: true, endedReason: true, ct: { select: { name: true } } },
      }),
      prisma.playerCT.findFirst({
        where: { status: 'ENDED', player: { guardianLinks: { some: { guardianUserId: userId, status: 'ACTIVE', revokedAt: null } } } },
        orderBy: { endedAt: 'desc' },
        select: { endedAt: true, endedReason: true, ct: { select: { name: true } } },
      }),
      prisma.player.findFirst({
        where: { userId },
        select: { birthDate: true },
      }),
    ]);

  if (activeClubMembership > 0 || activePlayerCt > 0 || activeSub > 0) return null;

  const candidates = [
    lastEndedCoach ? { role: 'COACH' as const, row: lastEndedCoach } : null,
    lastEndedAthlete ? { role: 'ATHLETE' as const, row: lastEndedAthlete } : null,
    lastEndedDependent ? { role: 'GUARDIAN' as const, row: lastEndedDependent } : null,
  ].filter((c): c is NonNullable<typeof c> => Boolean(c));

  candidates.sort((a, b) => (b.row.endedAt?.getTime() ?? -1) - (a.row.endedAt?.getTime() ?? -1));
  const latest = candidates[0];
  const notice = latest?.row.endedReason ? REASON_TO_NOTICE[latest.row.endedReason] : undefined;
  if (!latest || !notice || !latest.row.ct) return null;

  return {
    notice,
    role: latest.role,
    ctName: latest.row.ct.name,
    endedAt: latest.row.endedAt?.toISOString() ?? null,
    isMinor: latest.role === 'ATHLETE' && Boolean(player?.birthDate && isMinor(player.birthDate, now)),
  };
}
