import { prisma } from '@/lib/prisma';
import { fetchAllPlans } from '@/core/billing/plans-repository';
import { evaluateSeatQuotaSoftCap, type SeatKind, type SeatQuotaWarning } from '@/core/billing/seat-quota-rules';

/** Avalia soft cap (F2b) para o CT após criar atleta ou treinador; nunca bloqueia. */
export async function checkCtSeatQuotaWarning(
  ctId: string,
  seatKind: SeatKind,
): Promise<SeatQuotaWarning | null> {
  try {
    if (typeof prisma.subscription?.findFirst !== 'function') return null;
    const sub = await prisma.subscription.findFirst({
      where: { ctId, status: 'ACTIVE' },
      orderBy: { updatedAt: 'desc' },
      select: { planTier: true },
    });
    if (!sub?.planTier) return null;

    const allPlans = await fetchAllPlans();
    const currentPlan = allPlans.find((p) => p.id === sub.planTier);
    if (!currentPlan) return null;

    const currentCount = seatKind === 'ATHLETE'
      ? await prisma.playerCT.count({ where: { ctId, status: 'ACTIVE' } })
      : await prisma.membership.count({ where: { ctId, kind: 'TREINADOR', status: 'ACTIVE' } });

    return evaluateSeatQuotaSoftCap({ currentPlan, allPlans, seatKind, currentCount });
  } catch {
    return null;
  }
}
