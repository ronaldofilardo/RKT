import { prisma } from '@/lib/prisma';
import { BILLING_PLANS } from '@/core/billing/billing-plans';
import { getExemptionsOverviewSummary } from './overview-exemptions.logic';

export async function getFinancialOverviewLogic() {
  const [subs, usersInTrial, invoices, exemptions] = await Promise.all([
    prisma.subscription.findMany({ select: { status: true, planTier: true, cycle: true } }),
    prisma.user.count({
      where: {
        isActive: true,
        billingExempt: false,
        role: { not: 'ADMIN' },
        subscriptions: {
          none: { status: { in: ['ACTIVE', 'PAST_DUE', 'CANCELED', 'INACTIVE'] } },
        },
        memberships: {
          none: {
            status: 'ACTIVE',
            ct: {
              status: { not: 'SUSPENDED' },
              closureStatus: { not: 'APPROVED' },
              OR: [
                { billingExempt: true },
                { subscriptions: { some: { status: { in: ['ACTIVE', 'PAST_DUE'] } } } },
              ],
            },
          },
        },
        NOT: {
          athleteProfile: {
            playerCts: {
              some: {
                status: 'ACTIVE',
                ct: {
                  status: { not: 'SUSPENDED' },
                  closureStatus: { not: 'APPROVED' },
                  OR: [
                    { billingExempt: true },
                    { subscriptions: { some: { status: 'ACTIVE' } } },
                  ],
                },
              },
            },
          },
        },
      },
    }),
    prisma.invoice.findMany({ select: { status: true, value: true } }),
    getExemptionsOverviewSummary(),
  ]);

  const activeSubs = subs.filter((s) => s.status === 'ACTIVE');
  const pastDueSubs = subs.filter((s) => s.status === 'PAST_DUE');
  const suspendedSubs = subs.filter((s) => s.status === 'CANCELED' || s.status === 'INACTIVE');

  const estimatedMrr = activeSubs.reduce((acc, sub) => {
    const p = BILLING_PLANS.find((item) => item.id === sub.planTier);
    if (!p) return acc;
    return acc + (sub.cycle === 'YEARLY' ? p.yearlyPrice / 12 : p.monthlyPrice);
  }, 0);

  const paidInvoices = invoices.filter((i) => i.status === 'CONFIRMED' || i.status === 'RECEIVED');
  const totalPaidRevenue = paidInvoices.reduce((acc, i) => acc + Number(i.value), 0);

  return {
    inTrial: usersInTrial,
    active: activeSubs.length,
    pastDue: pastDueSubs.length,
    suspended: suspendedSubs.length,
    estimatedMrr: Number(estimatedMrr.toFixed(2)),
    totalPaidRevenue: Number(totalPaidRevenue.toFixed(2)),
    exemptions,
  };
}
