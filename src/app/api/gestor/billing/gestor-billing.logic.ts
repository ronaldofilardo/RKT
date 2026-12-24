import { prisma } from '@/lib/prisma';
import { calculateBillingState } from '@/core/billing/quota-engine.logic';
import { isCtBillingExemptActive } from '@/domain/billing-exempt-rules';
import { EFFECTIVE_CT_SUBSCRIPTION_STATUSES } from '@/services/ct-subscription-select.logic';

export async function loadGestorBillingPayload(ctId: string) {
  const ct = await prisma.trainingCenter.findUnique({
    where: { id: ctId },
    select: {
      createdAt: true,
      billingExempt: true,
      billingExemptRevokedAt: true,
      subscriptions: {
        where: { status: { in: EFFECTIVE_CT_SUBSCRIPTION_STATUSES } },
        orderBy: { updatedAt: 'desc' },
        take: 1,
        select: {
          planTier: true,
          cycle: true,
          status: true,
          pastDueSince: true,
          currentPeriodEnd: true,
          invoices: {
            orderBy: { dueDate: 'desc' },
            take: 12,
            select: {
              id: true,
              dueDate: true,
              value: true,
              status: true,
              invoiceUrl: true,
              bankSlipUrl: true,
              pixCopiaECola: true,
              paidAt: true,
            },
          },
        },
      },
    },
  });

  if (!ct) return null;

  const sub = ct.subscriptions[0] ?? null;
  const billingState = calculateBillingState({
    activeArea: 'GESTOR',
    activeContextId: `ct_${ctId}`,
    isBillingExempt: isCtBillingExemptActive(ct),
    hasActivePaidPlan: sub?.status === 'ACTIVE',
    subscriptionStatus: sub?.status ?? null,
    pastDueSince: sub?.pastDueSince ?? null,
    matchesCount: 0,
    accountCreatedAt: ct.createdAt,
  });

  return {
    billingState,
    subscription: sub
      ? {
          planTier: sub.planTier,
          cycle: sub.cycle,
          currentPeriodEnd: sub.currentPeriodEnd?.toISOString() ?? null,
          pastDueSince: sub.pastDueSince?.toISOString() ?? null,
        }
      : null,
    invoices: (sub?.invoices ?? []).map((inv) => ({
      id: inv.id,
      dueDate: inv.dueDate.toISOString(),
      value: inv.value.toString(),
      status: inv.status,
      invoiceUrl: inv.invoiceUrl,
      bankSlipUrl: inv.bankSlipUrl,
      pixCopiaECola: inv.pixCopiaECola,
      paidAt: inv.paidAt?.toISOString() ?? null,
    })),
  };
}
