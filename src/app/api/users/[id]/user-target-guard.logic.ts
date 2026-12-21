import { prisma } from '@/lib/prisma';
import { can, type Actor } from '@/core/access';

export async function canManageTargetUser(actor: Actor, targetUserId: string): Promise<boolean> {
  const target = await prisma.user.findUnique({
    where: { id: targetUserId },
    select: {
      role: true,
      memberships: {
        where: { status: 'ACTIVE', kind: 'PLATAFORMA' },
        select: { preset: true },
        take: 1,
      },
    },
  });
  const targetsPlatform = target?.role === 'ADMIN' || (target?.memberships?.length ?? 0) > 0;
  return can(actor, 'platform:users:manage', { targetsPlatform }).allow;
}
