import { prisma } from '@/lib/prisma';
import type { BillingAccountState } from '@/types/billing';

/** Retorna aviso CLUB_CLOSED se o atleta possuía vínculo em clube encerrado (para uso em conta pessoal). */
export async function findClosedAthleteClubNotice(
  userId: string,
): Promise<Pick<BillingAccountState, 'linkedEntityNotice' | 'linkedEntityName'> | Record<string, never>> {
  if (typeof prisma.playerCT?.findFirst !== 'function') return {};
  const closedLink = await prisma.playerCT.findFirst({
    where: {
      status: { in: ['ACTIVE', 'ENDED'] },
      player: { userId },
      ct: { closureStatus: 'APPROVED' },
    },
    orderBy: { endedAt: 'desc' },
    select: { ct: { select: { name: true } } },
  });
  if (!closedLink?.ct) return {};
  return { linkedEntityNotice: 'CLUB_CLOSED', linkedEntityName: closedLink.ct.name };
}
