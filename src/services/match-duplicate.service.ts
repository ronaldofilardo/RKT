import { prisma } from '@/lib/prisma';
import type { Prisma, PrismaClient } from '@prisma/client';

type TransactionClient = Parameters<Parameters<PrismaClient['$transaction']>[0]>[0];

export interface FindDuplicateOptions {
  includeTemplates?: boolean;
}

function dayWindow(reference: Date): { gte: Date; lte: Date } {
  const gte = new Date(reference);
  gte.setHours(0, 0, 0, 0);
  const lte = new Date(reference);
  lte.setHours(23, 59, 59, 999);
  return { gte, lte };
}

export async function findDuplicateMatch(
  player1Id: string,
  player2Id: string,
  scheduledAt: Date | null,
  matchType: 'SINGLES' | 'DOUBLES' = 'SINGLES',
  player1PartnerId?: string | null,
  player2PartnerId?: string | null,
  tx?: TransactionClient,
  createdByUserId?: string | null,
  options?: FindDuplicateOptions,
) {
  const isTemplate = Boolean(options?.includeTemplates);
  const dateFilter: Prisma.MatchWhereInput = scheduledAt
    ? { scheduledAt: dayWindow(scheduledAt), state: { not: 'CANCELLED' } }
    : { createdAt: dayWindow(new Date()), state: { in: ['SCHEDULED', 'IN_PROGRESS'] } };

  const baseWhere: Prisma.MatchWhereInput = {
    deletedAt: null,
    matchType,
    isTemplate,
    ...dateFilter,
    ...(createdByUserId ? { createdByUserId } : {}),
  };

  const client = tx ?? prisma;

  if (matchType === 'SINGLES') {
    return client.match.findFirst({
      where: {
        ...baseWhere,
        OR: [
          { player1Id, player2Id },
          { player1Id: player2Id, player2Id: player1Id },
        ],
      },
      include: { player1: true, player2: true },
    });
  }

  const p1Side = [player1Id, player1PartnerId].filter(Boolean) as string[];
  const p2Side = [player2Id, player2PartnerId].filter(Boolean) as string[];

  return client.match.findFirst({
    where: {
      ...baseWhere,
      OR: [
        { player1Id: { in: p1Side }, player2Id: { in: p2Side }, player1PartnerId: { in: p1Side }, player2PartnerId: { in: p2Side } },
        { player1Id: { in: p2Side }, player2Id: { in: p1Side }, player1PartnerId: { in: p2Side }, player2PartnerId: { in: p1Side } },
      ],
    },
    include: { player1: true, player2: true, player1Partner: true, player2Partner: true },
  });
}
