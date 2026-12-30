import { prisma } from '@/lib/prisma';
import { calculateBillingState } from '@/core/billing/quota-engine.logic';
import { isCtBillingExemptActive } from '@/domain/billing-exempt-rules';
import { loadTargetExemptionState } from '@/services/billing-exemption-eval.service';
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
          effectiveValue: true,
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
              billingType: true,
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
  const ctExemption = await loadTargetExemptionState({ ctId });
  const hasPolicyRecord = Boolean(ctExemption.accessEvaluation || ctExemption.trialBlockedByExemption);
  const billingState = calculateBillingState({
    activeArea: 'GESTOR',
    activeContextId: `ct_${ctId}`,
    isBillingExempt: hasPolicyRecord ? false : isCtBillingExemptActive(ct),
    accessExemption: ctExemption.accessEvaluation,
    trialBlockedByExemption: ctExemption.trialBlockedByExemption,
    hasActivePaidPlan: sub?.status === 'ACTIVE',
    subscriptionStatus: sub?.status ?? null,
    pastDueSince: sub?.pastDueSince ?? null,
    matchesCount: ctExemption.accessEvaluation?.matchesUsed ?? 0,
    accountCreatedAt: ct.createdAt,
  });

  return {
    billingState: {
      ...billingState,
      activeFeeDiscount: ctExemption.feeDiscount
        ? {
            discountPercent: ctExemption.feeDiscount.discountPercent,
            discountFixedCents: ctExemption.feeDiscount.discountFixedCents,
            durationCycles: ctExemption.feeDiscount.durationCycles,
          }
        : null,
    },
    subscription: sub
      ? {
          planTier: sub.planTier,
          cycle: sub.cycle,
          effectiveValue: sub.effectiveValue?.toString() ?? null,
          paymentMethod: sub.invoices.find((inv) => inv.billingType)?.billingType ?? null,
          currentPeriodEnd: sub.currentPeriodEnd?.toISOString() ?? null,
          pastDueSince: sub.pastDueSince?.toISOString() ?? null,
        }
      : null,
    invoices: (sub?.invoices ?? []).map((inv) => ({
      id: inv.id,
      dueDate: inv.dueDate.toISOString(),
      value: inv.value.toString(),
      status: inv.status,
      billingType: inv.billingType ?? null,
      invoiceUrl: inv.invoiceUrl,
      bankSlipUrl: inv.bankSlipUrl,
      pixCopiaECola: inv.pixCopiaECola,
      paidAt: inv.paidAt?.toISOString() ?? null,
    })),
  };
}
