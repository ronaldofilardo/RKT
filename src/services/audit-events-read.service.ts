import type { Prisma } from '@prisma/client';
import { resolveDomainActions } from '@/core/audit/audit-catalog';
import { prisma } from '@/lib/prisma';
import type { AuditEventsQuery } from '@/schemas/audit-query';
import { buildDateRange, sliceCursorPage } from './audit-read-filters.logic';

function buildEventsWhere(query: AuditEventsQuery): Prisma.AuditLogWhereInput {
  const createdAt = buildDateRange(query.from, query.to);
  const domainActions = !query.action ? resolveDomainActions(query.domain) : undefined;
  return {
    ...(createdAt ? { createdAt } : {}),
    ...(query.action ? { action: query.action } : {}),
    ...(domainActions ? { action: { in: [...domainActions] } } : {}),
    ...(query.profile ? { actorProfile: query.profile } : {}),
    ...(query.ctId ? { ctId: query.ctId } : {}),
    ...(query.actorUserId ? { actorUserId: query.actorUserId } : {}),
    ...(query.resourceType ? { resourceType: query.resourceType } : {}),
    ...(query.resourceId ? { resourceId: query.resourceId } : {}),
    ...(query.q
      ? {
          OR: [
            { action: { contains: query.q, mode: 'insensitive' } },
            { resourceId: { contains: query.q, mode: 'insensitive' } },
            { actorUserId: { contains: query.q, mode: 'insensitive' } },
          ],
        }
      : {}),
  };
}

/** Lista trilha unificada de auditoria (`AuditLog`) em modo somente leitura com paginação por cursor. */
export async function listAuditEvents(query: AuditEventsQuery) {
  const where = buildEventsWhere(query);
  const rows = await prisma.auditLog.findMany({
    where,
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    take: query.limit + 1,
    ...(query.cursor ? { cursor: { id: query.cursor }, skip: 1 } : {}),
    select: {
      id: true,
      createdAt: true,
      chainSeq: true,
      hash: true,
      actorUserId: true,
      actorProfile: true,
      actorCtId: true,
      action: true,
      resourceType: true,
      resourceId: true,
      ctId: true,
      ipHash: true,
      userAgent: true,
      requestId: true,
      meta: true,
    },
  });
  return sliceCursorPage(rows, query.limit);
}
