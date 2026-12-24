import { prisma } from '@/lib/prisma';

export async function loadActiveCoachMemberships(
  targetCoachIds: string[],
  ctId: string,
): Promise<Array<{ userId: string }>> {
  if (typeof prisma.membership?.findMany === 'function') {
    return prisma.membership.findMany({
      where: { userId: { in: targetCoachIds }, ctId, status: 'ACTIVE' },
      select: { userId: true },
    });
  }
  const single = await prisma.membership?.findFirst?.({
    where: { userId: targetCoachIds[0], ctId, status: 'ACTIVE' },
    select: { userId: true },
  });
  return single ? [single] : [];
}
