import { prisma } from '@/lib/prisma';
import { ADULT_AGE } from '@/core/access/age';
import type { PoolPlayerRow } from '@/core/access/pool';

const POOL_SELECT = {
  id: true,
  name: true,
  birthDate: true,
  athleteCode: true,
  club: true,
  nickname: true,
  poolVisible: true,
  playerCts: {
    where: { status: 'ACTIVE' as const },
    select: { ct: { select: { name: true } } },
    take: 1,
  },
  coachAthleteLinks: {
    where: { status: 'ACTIVE' as const },
    select: { coach: { select: { name: true } } },
    take: 1,
  },
} as const;

function computeAdultCutoffDate(now: Date): Date {
  return new Date(Date.UTC(now.getUTCFullYear() - ADULT_AGE, now.getUTCMonth(), now.getUTCDate()));
}

/** Lista atletas do pool com escopo de CT (toggle "Meu clube") ou Pool Público global (opt-in + origens). */
export async function listPoolPlayers({
  cursor,
  limit = 20,
  q,
  ctIds,
  excludeCtIds,
  now = new Date(),
}: {
  cursor?: string | null;
  limit?: number;
  q?: string | null;
  ctIds?: string[] | null;
  excludeCtIds?: string[] | null;
  now?: Date;
}): Promise<PoolPlayerRow[]> {
  const where: Record<string, unknown> = { mergedIntoId: null };

  if (ctIds && ctIds.length > 0) {
    where.playerCts = { some: { ctId: { in: ctIds }, status: 'ACTIVE' } };
    if (q) {
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { nickname: { contains: q, mode: 'insensitive' } },
        { athleteCode: { contains: q, mode: 'insensitive' } },
      ];
    }
  } else {
    where.poolVisible = true;
    const notClauses: Record<string, unknown>[] = [{ identityStatus: 'PROVISIONAL', userId: null }];
    if (excludeCtIds && excludeCtIds.length > 0) {
      notClauses.push({ playerCts: { some: { ctId: { in: excludeCtIds }, status: 'ACTIVE' } } });
    }
    where.NOT = notClauses;
    if (q) {
      const adultCutoff = computeAdultCutoffDate(now);
      where.OR = [
        { nickname: { contains: q, mode: 'insensitive' } },
        { athleteCode: { contains: q, mode: 'insensitive' } },
        { AND: [{ birthDate: { lte: adultCutoff } }, { name: { contains: q, mode: 'insensitive' } }] },
      ];
    }
  }

  return prisma.player.findMany({
    take: limit,
    ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
    where,
    select: POOL_SELECT,
    orderBy: { name: 'asc' },
  });
}
