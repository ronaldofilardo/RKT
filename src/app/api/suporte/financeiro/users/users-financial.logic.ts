import { prisma } from '@/lib/prisma';
import { mapUserFinancialStatus } from './users-financial-mapper';
import { buildRawFinancialUserData } from './users-financial-resolver';
import { FINANCIAL_USER_SELECT } from './users-financial-select';

export async function listUsersFinancialLogic() {
  const users = await prisma.user.findMany({
    select: FINANCIAL_USER_SELECT,
    orderBy: { createdAt: 'desc' },
    take: 200,
  });

  const userIds = users.map((u) => u.id);
  const matchCounts = await prisma.match.groupBy({
    by: ['createdByUserId'],
    where: { createdByUserId: { in: userIds }, deletedAt: null },
    _count: { id: true },
  });
  const countMap = new Map(matchCounts.map((m) => [m.createdByUserId, m._count.id]));

  const items = users.map((u) =>
    mapUserFinancialStatus(buildRawFinancialUserData(u, countMap.get(u.id) ?? 0)),
  );

  return { items, total: items.length };
}
