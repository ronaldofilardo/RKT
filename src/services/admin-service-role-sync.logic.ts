import { prisma } from '@/lib/prisma';
import {
  ensureMembershipForRole,
  removeIncompatibleMemberships,
  syncAthleteRoleProfile,
} from './admin-service-role-sync-helpers.logic';

export async function syncUserRoleMemberships(userId: string, targetRole: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { memberships: true, athleteProfile: true },
  });
  if (!user) return;

  await removeIncompatibleMemberships(userId, targetRole);

  if (targetRole === 'SUPORTE' || targetRole === 'GESTOR' || targetRole === 'TREINADOR') {
    await ensureMembershipForRole(userId, targetRole, user.memberships ?? []);
    return;
  }

  if (targetRole === 'ATLETA_CLUBE' || targetRole === 'ATLETA_INDEPENDENTE' || targetRole === 'ATLETA_AVULSO') {
    const canonicalRole = targetRole === 'ATLETA_CLUBE' ? 'ATLETA_CLUBE' : 'ATLETA_INDEPENDENTE';
    await syncAthleteRoleProfile({
      userId,
      targetRole: canonicalRole,
      name: user.name,
      email: user.email,
      existingPlayerId: user.athleteProfile?.id,
    });
  }
}
