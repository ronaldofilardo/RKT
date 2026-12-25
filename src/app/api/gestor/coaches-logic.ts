import { prisma } from '@/lib/prisma';
import { createCoach, type CoachInput } from './coaches-create.logic';

export { createCoach, type CoachInput };

export type CoachListFilter = 'ACTIVE' | 'INACTIVE' | 'ALL';

function resolveStatusFilter(filter: CoachListFilter): string[] {
  if (filter === 'INACTIVE') return ['SUSPENDED'];
  if (filter === 'ALL') return ['ACTIVE', 'SUSPENDED'];
  return ['ACTIVE'];
}

export interface CoachListOptions {
  limit?: number;
  cursor?: string;
}

export async function listCoaches(ctIds: string[] | string, filter: CoachListFilter = 'ACTIVE', options?: CoachListOptions) {
  const ids = Array.isArray(ctIds) ? ctIds : [ctIds];
  const statuses = resolveStatusFilter(filter);
  const rawLimit = options?.limit ?? 100;
  const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(Math.floor(rawLimit), 100) : 100;
  const cursor = options?.cursor?.trim() || undefined;
  const fetched = await prisma.membership.findMany({
    where: { ctId: { in: ids }, kind: 'TREINADOR', status: { in: statuses as any } },
    take: limit + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    select: {
      id: true,
      status: true,
      endedAt: true,
      user: {
        select: {
          id: true,
          name: true,
          cpf: true,
          email: true,
          createdAt: true,
          mustChangePassword: true,
        },
      },
    },
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
  });
  const hasMore = fetched.length > limit;
  const rows = hasMore ? fetched.slice(0, limit) : fetched;
  const items = rows.map((r) => ({
    id: r.id,
    status: r.status,
    endedAt: r.endedAt,
    canInsertAthletes: (r as any).canInsertAthletes ?? true,
    user: r.user,
  }));
  return { items, nextCursor: hasMore ? rows[rows.length - 1]?.id ?? null : null };
}

export async function updateCoachPermissions(membershipId: string, data: { canInsertAthletes: boolean }) {
  await prisma.$executeRaw`UPDATE "memberships" SET "canInsertAthletes" = ${data.canInsertAthletes} WHERE "id" = ${membershipId}`;
  return prisma.membership.findUnique({
    where: { id: membershipId },
    select: { id: true },
  });
}
