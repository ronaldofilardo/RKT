import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import type { AuditAccessQuery } from '@/schemas/audit-query';
import { buildDateRange, sliceCursorPage } from './audit-read-filters.logic';

function buildAccessWhere(query: AuditAccessQuery): Prisma.AccessEventWhereInput {
  const createdAt = buildDateRange(query.from, query.to);
  return {
    ...(createdAt ? { createdAt } : {}),
    ...(query.profile ? { profile: query.profile } : {}),
    ...(query.ctId ? { ctId: query.ctId } : {}),
    ...(query.event ? { event: query.event } : {}),
    ...(query.userId ? { userId: query.userId } : {}),
  };
}

/** Lista eventos de acesso e sessão (`AccessEvent`) com paginação por cursor e resumo por tipo de evento. */
export async function listAuditAccess(query: AuditAccessQuery) {
  const where = buildAccessWhere(query);
  const rowsPromise = prisma.accessEvent.findMany({
    where,
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    take: query.limit + 1,
    ...(query.cursor ? { cursor: { id: query.cursor }, skip: 1 } : {}),
    select: {
      id: true,
      createdAt: true,
      userId: true,
      identifierHash: true,
      profile: true,
      ctId: true,
      event: true,
      reason: true,
      method: true,
      ipHash: true,
      userAgent: true,
    },
  });

  const summaryPromise = query.cursor
    ? Promise.resolve(null)
    : prisma.accessEvent.groupBy({ by: ['event'], where, _count: { _all: true } });

  const [rows, grouped] = await Promise.all([rowsPromise, summaryPromise]);
  const summary = grouped
    ? Object.fromEntries(grouped.map((g) => [g.event, g._count._all]))
    : null;
  return { ...sliceCursorPage(rows, query.limit), summary };
}
