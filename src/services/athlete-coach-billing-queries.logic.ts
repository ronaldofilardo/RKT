import { prisma } from '@/lib/prisma';

export async function findActiveCoachLinksForUser(userId: string) {
  if (typeof prisma.coachAthleteLink?.findMany !== 'function') return null;
  return prisma.coachAthleteLink.findMany({
    where: { status: 'ACTIVE', player: { userId } },
    select: {
      coach: {
        select: {
          id: true,
          name: true,
          billingExempt: true,
          createdAt: true,
          subscriptions: {
            where: { ctId: null, playerId: null, status: { in: ['ACTIVE', 'PAST_DUE', 'CANCELED', 'INACTIVE'] } },
            orderBy: { updatedAt: 'desc' },
            select: { status: true, pastDueSince: true },
            take: 1,
          },
        },
      },
    },
  });
}

export async function getLatestPersonalSubscription(userId: string, playerId?: string | null) {
  if (typeof prisma.subscription?.findFirst !== 'function') return null;
  const scope = playerId ? { OR: [{ userId, playerId: null }, { playerId }] } : { userId, playerId: null };
  return prisma.subscription.findFirst({
    where: { ...scope, ctId: null, status: { in: ['ACTIVE', 'PAST_DUE', 'CANCELED', 'INACTIVE'] } },
    orderBy: { updatedAt: 'desc' },
    select: { status: true, pastDueSince: true, planTier: true },
  });
}

export async function countCoachPersonalMatchesMap(coachIds: string[]): Promise<Map<string, number>> {
  const counts = new Map<string, number>();
  if (coachIds.length === 0) return counts;

  if (typeof prisma.match?.groupBy === 'function') {
    const grouped = await prisma.match.groupBy({
      by: ['createdByUserId'],
      where: { createdByUserId: { in: coachIds }, ctId: null, deletedAt: null, isTemplate: false, isPublicTemplate: false },
      _count: { _all: true },
    });
    for (const row of grouped) {
      if (row.createdByUserId) counts.set(row.createdByUserId, row._count._all);
    }
    return counts;
  }

  if (typeof prisma.match?.count !== 'function') return counts;

  const entries = await Promise.all(
    coachIds.map(async (coachId) => {
      const total = await prisma.match.count({
        where: { createdByUserId: coachId, ctId: null, deletedAt: null, isTemplate: false, isPublicTemplate: false },
      });
      return [coachId, total] as const;
    }),
  );
  for (const [coachId, total] of entries) counts.set(coachId, total);
  return counts;
}
