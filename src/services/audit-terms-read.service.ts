import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import type { AuditTermsPendingQuery, AuditTermsQuery } from '@/schemas/audit-query';
import { buildDateRange, sliceCursorPage } from './audit-read-filters.logic';

function buildAcceptancesWhere(query: AuditTermsQuery): Prisma.TermsAcceptanceWhereInput {
  const acceptedAt = buildDateRange(query.from, query.to);
  const versionFilter =
    query.kind || query.version
      ? { ...(query.kind ? { kind: query.kind } : {}), ...(query.version ? { version: query.version } : {}) }
      : undefined;
  return {
    ...(acceptedAt ? { acceptedAt } : {}),
    ...(query.userId ? { userId: query.userId } : {}),
    ...(versionFilter ? { termsVersion: versionFilter } : {}),
  };
}

/** Lista catálogo versionado de termos e aceites append-only paginados por cursor. */
export async function listTermsAudit(query: AuditTermsQuery) {
  const versionsPromise = query.cursor
    ? Promise.resolve(null)
    : prisma.termsVersion.findMany({
        orderBy: [{ kind: 'asc' }, { effectiveAt: 'desc' }],
        select: {
          id: true,
          kind: true,
          version: true,
          contentHash: true,
          effectiveAt: true,
          archivedUrl: true,
          _count: { select: { acceptances: true } },
        },
      });

  const acceptancesPromise = prisma.termsAcceptance.findMany({
    where: buildAcceptancesWhere(query),
    orderBy: [{ acceptedAt: 'desc' }, { id: 'desc' }],
    take: query.limit + 1,
    ...(query.cursor ? { cursor: { id: query.cursor }, skip: 1 } : {}),
    select: {
      id: true,
      userId: true,
      contentHash: true,
      origin: true,
      ipHash: true,
      userAgent: true,
      acceptedAt: true,
      termsVersion: { select: { id: true, kind: true, version: true } },
    },
  });

  const [versions, rows] = await Promise.all([versionsPromise, acceptancesPromise]);
  return { versions, ...sliceCursorPage(rows, query.limit) };
}

/** Lista contas ativas sem aceite registrado na versão vigente do documento selecionado. */
export async function listPendingTermsUsers(query: AuditTermsPendingQuery) {
  const currentVersion = await prisma.termsVersion.findFirst({
    where: { kind: query.kind },
    orderBy: { effectiveAt: 'desc' },
    select: { id: true, kind: true, version: true, contentHash: true },
  });
  if (!currentVersion) return { currentVersion: null, items: [], nextCursor: null };

  const accepted = await prisma.termsAcceptance.findMany({
    where: { termsVersionId: currentVersion.id },
    select: { userId: true },
    distinct: ['userId'],
  });
  const acceptedIds = accepted.map((row) => row.userId);

  const rows = await prisma.user.findMany({
    where: {
      isActive: true,
      ...(acceptedIds.length > 0 ? { id: { notIn: acceptedIds } } : {}),
      ...(query.ctId ? { memberships: { some: { ctId: query.ctId, status: 'ACTIVE' } } } : {}),
    },
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    take: query.limit + 1,
    ...(query.cursor ? { cursor: { id: query.cursor }, skip: 1 } : {}),
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  });

  return { currentVersion, ...sliceCursorPage(rows, query.limit) };
}
