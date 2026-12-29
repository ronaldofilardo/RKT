import { prisma } from '@/lib/prisma';
import { mapUserFinancialStatus } from './users-financial-mapper';
import { buildRawFinancialUserData } from './users-financial-resolver';
import { FINANCIAL_USER_SELECT } from './users-financial-select';
import { loadActiveExemptionsMap } from './users-financial-exemptions.logic';

export async function listUsersFinancialLogic() {
  const users = await prisma.user.findMany({
    where: {
      role: { not: 'ADMIN' },
      memberships: { none: { kind: 'PLATAFORMA', status: 'ACTIVE' } },
    },
    select: FINANCIAL_USER_SELECT,
    orderBy: { createdAt: 'desc' },
    take: 200,
  });

  const userIds = users.map((u) => u.id);
  const ctIds = Array.from(
    new Set(
      users.flatMap((u) => u.memberships.filter((m) => m.kind === 'GESTOR' && m.ctId).map((m) => m.ctId as string)),
    ),
  );

  const [matchCounts, exemptionsMap] = await Promise.all([
    prisma.match.groupBy({
      by: ['createdByUserId'],
      where: { createdByUserId: { in: userIds }, deletedAt: null },
      _count: { id: true },
    }),
    loadActiveExemptionsMap(userIds, ctIds),
  ]);
  const countMap = new Map(matchCounts.map((m) => [m.createdByUserId, m._count.id]));

  const items = users.map((u) =>
    mapUserFinancialStatus(buildRawFinancialUserData(u, countMap.get(u.id) ?? 0, exemptionsMap)),
  );

  return { items, total: items.length };
}
