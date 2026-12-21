import { prisma } from '@/lib/prisma';

export async function loadUserForAreaSwitch(userId: string) {
  return prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      role: true,
      sessionVersion: true,
      mustChangePassword: true,
      canOperate: true,
      athleteProfile: { select: { id: true } },
      coachAthleteLinks: { where: { status: 'ACTIVE' }, select: { playerId: true }, take: 1 },
      guardianLinks: { where: { status: 'ACTIVE', revokedAt: null }, select: { id: true }, take: 1 },
      memberships: {
        where: { status: 'ACTIVE' },
        select: {
          kind: true,
          preset: true,
          ctId: true,
          status: true,
          ct: { select: { id: true, name: true, status: true } },
        },
      },
    },
  });
}
