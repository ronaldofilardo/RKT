import { prisma } from '@/lib/prisma';
import { BILLING_PLANS } from '@/core/billing/billing-plans';
import {
  calculateAnnualRescissionFee,
  isIpcaDisagreementExempt,
  type RescissionReason,
} from '@/domain/rescission-rules';

export async function getActiveClubSubscription(ctId: string) {
  return prisma.subscription.findFirst({
    where: { ctId, status: { in: ['ACTIVE', 'TRIAL', 'PAST_DUE'] } },
    orderBy: { updatedAt: 'desc' },
    select: { id: true, planTier: true, cycle: true, currentPeriodEnd: true, reajusteNotifiedAt: true },
  });
}

export function computeClosureFee(
  sub: Awaited<ReturnType<typeof getActiveClubSubscription>>,
  reason: RescissionReason,
) {
  const plan = sub ? BILLING_PLANS.find((p) => p.id === sub.planTier) : null;
  const monthlyEquivalent = plan ? (sub?.cycle === 'YEARLY' ? plan.yearlyPrice / 12 : plan.monthlyPrice) : 0;
  const ipcaExemptEligible = isIpcaDisagreementExempt(sub?.reajusteNotifiedAt ?? null);
  const fee = calculateAnnualRescissionFee({
    cycle: sub?.cycle ?? null,
    monthlyEquivalent,
    currentPeriodEnd: sub?.currentPeriodEnd ?? null,
    reason,
    reajusteNotifiedAt: sub?.reajusteNotifiedAt ?? null,
  });
  return { fee, ipcaExemptEligible };
}
