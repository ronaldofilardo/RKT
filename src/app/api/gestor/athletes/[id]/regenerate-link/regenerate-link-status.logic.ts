import { prisma } from '@/lib/prisma';

export interface GuardianActiveStatus {
  guardianActive: boolean;
  guardianName?: string | null;
}

/**
 * Verifica se o menor já possui responsável legal com vínculo ativo e conta com senha própria.
 */
export async function checkActiveGuardianAccount(playerId: string): Promise<GuardianActiveStatus> {
  if (!prisma.guardianLink?.findFirst) {
    return { guardianActive: false };
  }
  const activeLink = await prisma.guardianLink.findFirst({
    where: {
      playerId,
      status: 'ACTIVE',
      revokedAt: null,
      confirmedAt: { not: null },
    },
    select: {
      guardian: { select: { name: true, mustChangePassword: true } },
    },
  });

  if (!activeLink?.guardian) return { guardianActive: false };
  return {
    guardianActive: activeLink.guardian.mustChangePassword === false,
    guardianName: activeLink.guardian.name,
  };
}
