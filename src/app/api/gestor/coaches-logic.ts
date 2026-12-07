import { prisma } from '@/lib/prisma';
import { createCoach, type CoachInput } from './coaches-create.logic';

export { createCoach, type CoachInput };

export type CoachListFilter = 'ACTIVE' | 'INACTIVE' | 'ALL';

function resolveStatusFilter(filter: CoachListFilter): string[] {
  if (filter === 'INACTIVE') return ['SUSPENDED'];
  if (filter === 'ALL') return ['ACTIVE', 'SUSPENDED'];
  return ['ACTIVE'];
}

export async function listCoaches(ctIds: string[] | string, filter: CoachListFilter = 'ACTIVE') {
  const ids = Array.isArray(ctIds) ? ctIds : [ctIds];
  const statuses = resolveStatusFilter(filter);
  const rows = await prisma.membership.findMany({
    where: { ctId: { in: ids }, kind: 'TREINADOR', status: { in: statuses as any } },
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
    orderBy: { createdAt: 'desc' },
  });
  return rows.map((r) => ({
    id: r.id,
    status: r.status,
    endedAt: r.endedAt,
    canInsertAthletes: (r as any).canInsertAthletes ?? true,
    user: r.user,
  }));
}

export async function updateCoachPermissions(membershipId: string, data: { canInsertAthletes: boolean }) {
  try {
    await prisma.$executeRaw`UPDATE "memberships" SET "canInsertAthletes" = ${data.canInsertAthletes} WHERE "id" = ${membershipId}`;
  } catch {
    // Coluna ainda não existe no banco; ignora silenciosamente.
  }
  return prisma.membership.findUnique({
    where: { id: membershipId },
    select: { id: true },
  });
}
