import { prisma } from '@/lib/prisma';
import { isMinor } from '@/core/access/age';

export interface ClubRemovalNotice {
  notice: 'REMOVED_BY_GESTOR';
  role: 'ATHLETE' | 'COACH';
  ctName: string;
  endedAt: string | null;
  isMinor: boolean;
}

/**
 * Detecta se o usuário teve seu último vínculo de clube encerrado pelo gestor
 * (endedReason = 'GESTOR_REMOVED') e NÃO possui outro vínculo ativo nem plano pessoal ativo.
 */
export async function findClubRemovalNotice(
  userId: string,
  now: Date = new Date(),
): Promise<ClubRemovalNotice | null> {
  const [activeClubMembership, activePlayerCt, activeSub, lastEndedCoach, lastEndedAthlete, player] =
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
      prisma.player.findFirst({
        where: { userId },
        select: { birthDate: true },
      }),
    ]);

  if (activeClubMembership > 0 || activePlayerCt > 0 || activeSub > 0) return null;

  const coachTime = lastEndedCoach?.endedAt?.getTime() ?? -1;
  const athleteTime = lastEndedAthlete?.endedAt?.getTime() ?? -1;
  const latest = coachTime >= athleteTime
    ? (lastEndedCoach ? { role: 'COACH' as const, row: lastEndedCoach } : null)
    : (lastEndedAthlete ? { role: 'ATHLETE' as const, row: lastEndedAthlete } : null);

  if (!latest || latest.row.endedReason !== 'GESTOR_REMOVED' || !latest.row.ct) return null;

  return {
    notice: 'REMOVED_BY_GESTOR',
    role: latest.role,
    ctName: latest.row.ct.name,
    endedAt: latest.row.endedAt?.toISOString() ?? null,
    isMinor: latest.role === 'ATHLETE' && Boolean(player?.birthDate && isMinor(player.birthDate, now)),
  };
}
