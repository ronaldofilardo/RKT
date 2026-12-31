import { prisma } from '@/lib/prisma';
import { cachedQuery } from '@/lib/server-cache.logic';

export const CLUBS_CACHE_TAG = 'clubs-list';

async function queryClubsFromDb() {
  return prisma.club.findMany({
    orderBy: { name: 'asc' },
    take: 100,
    select: { id: true, name: true, city: true, ctId: true, createdAt: true },
  });
}

export const listClubsCached = cachedQuery(
  queryClubsFromDb,
  ['clubs-list'],
  { revalidate: 300, tags: [CLUBS_CACHE_TAG] },
);
