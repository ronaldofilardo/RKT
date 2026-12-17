import { prisma } from '@/lib/prisma';

export async function findClubLinksForAthleteUser(
  userId: string,
  normalizedCtId?: string | null,
) {
  if (typeof prisma.playerCT?.findMany !== 'function') return null;
  return prisma.playerCT.findMany({
    where: {
      OR: [{ status: 'ACTIVE' }, { status: 'ENDED', ct: { closureStatus: 'APPROVED' } }],
      player: { userId },
      ...(normalizedCtId ? { ctId: normalizedCtId } : {}),
    },
    select: {
      ct: {
        select: {
          id: true,
          name: true,
          createdAt: true,
          status: true,
          closureStatus: true,
          billingExempt: true,
          billingExemptRevokedAt: true,
          subscriptions: {
            where: { status: { in: ['ACTIVE', 'PAST_DUE', 'CANCELED', 'INACTIVE'] } },
            orderBy: { updatedAt: 'desc' },
            select: { id: true, status: true, pastDueSince: true },
            take: 1,
          },
        },
      },
    },
  });
}
