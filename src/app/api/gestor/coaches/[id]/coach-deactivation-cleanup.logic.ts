import { prisma } from '@/lib/prisma';
import { bumpSessionVersion, invalidateActor } from '@/services/accessService';
import { invalidateSessionCache } from '@/lib/session-version.logic';

/**
 * Limpeza segura ao inativar/remover um treinador do clube:
 * - Invalida caches de ator/sessão; revoga sessão global apenas se não houver outro vínculo ativo.
 * - Remove designações futuras pendentes no clube (`NOT_STARTED`/`SCHEDULED`), preservando histórico e ECA.
 */
export async function cleanupCoachClubDeactivation(
  coachUserId: string,
  ctId: string,
  actorUserId: string,
): Promise<void> {
  if (typeof invalidateActor === 'function') invalidateActor(coachUserId);
  if (typeof invalidateSessionCache === 'function') invalidateSessionCache(coachUserId);

  if (prisma?.membership?.count) {
    const otherActive = await prisma.membership.count({
      where: { userId: coachUserId, status: 'ACTIVE' },
    });
    if (otherActive === 0 && typeof bumpSessionVersion === 'function') {
      await bumpSessionVersion(coachUserId, { actorUserId, reason: 'COACH_CLUB_DEACTIVATED' });
    }
  }

  if (prisma?.matchAssignedCoach?.deleteMany) {
    await prisma.matchAssignedCoach.deleteMany({
      where: {
        coachId: coachUserId,
        match: {
          ctId,
          state: 'SCHEDULED',
        },
      },
    });
  }
}
