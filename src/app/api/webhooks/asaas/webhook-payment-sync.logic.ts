import type { Prisma } from '@prisma/client';
import { resolvePlanTarget } from '@/core/billing/plan-target-rules';

type TxClient = Pick<Prisma.TransactionClient, 'subscription'> & Partial<Pick<Prisma.TransactionClient, 'user'>>;

function computeNextPeriodEnd(
  cycle?: string | null,
  currentPeriodEnd?: Date | null,
  now: Date = new Date(),
): Date {
  // Onda 2.2: preserva dias/meses já pagos em renovação antecipada.
  const base = currentPeriodEnd && currentPeriodEnd.getTime() > now.getTime()
    ? new Date(currentPeriodEnd)
    : new Date(now);
  if (cycle === 'YEARLY') base.setFullYear(base.getFullYear() + 1);
  else base.setMonth(base.getMonth() + 1);
  return base;
}

export async function syncSubscriptionFromPayment(
  tx: TxClient,
  subscriptionId: string,
  event: string,
  options?: { isLatestInvoice?: boolean; prefetched?: any },
): Promise<{
  id: string;
  ctId: string | null;
  planTier?: string | null;
  cycle?: string | null;
  shouldInvalidate: boolean;
  invalidateUserId: string | null;
} | null> {
  const subscription = options?.prefetched ?? await tx.subscription.findUnique({
    where: { asaasSubscriptionId: subscriptionId },
  });
  if (!subscription) return null;

  const isPaid = event === 'PAYMENT_CONFIRMED' || event === 'PAYMENT_RECEIVED';
  const isOverdue = event === 'PAYMENT_OVERDUE' || event === 'PAYMENT_CHARGEBACK_REQUESTED';
  const isRefundOrDelete = (event === 'PAYMENT_REFUNDED' || event === 'PAYMENT_DELETED') && (options?.isLatestInvoice !== false);
  let invalidateUserId: string | null = null;

  if (isPaid) {
    await tx.subscription.update({
      where: { id: subscription.id },
      data: {
        status: 'ACTIVE',
        pastDueSince: null,
        inactivatedAt: null,
        currentPeriodEnd: computeNextPeriodEnd(subscription.cycle, subscription.currentPeriodEnd),
      },
    });
    // Onda 1.3: ativa canOperate para RESPONSAVEL que contrata RESPONSAVEL_PRO / FAMILY.
    if (
      subscription.userId &&
      subscription.planTier &&
      resolvePlanTarget(subscription.planTier) === 'RESPONSAVEL' &&
      typeof tx.user?.update === 'function'
    ) {
      await tx.user.update({ where: { id: subscription.userId }, data: { canOperate: true } });
      invalidateUserId = subscription.userId;
    }
  } else if (isOverdue) {
    await tx.subscription.update({
      where: { id: subscription.id },
      data: { status: 'PAST_DUE', pastDueSince: subscription.pastDueSince ?? new Date() },
    });
  } else if (isRefundOrDelete) {
    await tx.subscription.update({
      where: { id: subscription.id },
      data: { status: 'CANCELED', rescissionReason: event },
    });
  }

  return {
    id: subscription.id,
    ctId: subscription.ctId ?? null,
    planTier: subscription.planTier ?? null,
    cycle: subscription.cycle ?? null,
    shouldInvalidate: isPaid || isOverdue || isRefundOrDelete,
    invalidateUserId,
  };
}
