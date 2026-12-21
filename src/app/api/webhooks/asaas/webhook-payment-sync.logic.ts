import type { Prisma } from '@prisma/client';

type TxClient = Pick<Prisma.TransactionClient, 'subscription'>;

function computeNextPeriodEnd(cycle?: string | null, from: Date = new Date()): Date {
  const next = new Date(from);
  if (cycle === 'YEARLY') next.setFullYear(next.getFullYear() + 1);
  else next.setMonth(next.getMonth() + 1);
  return next;
}

export async function syncSubscriptionFromPayment(
  tx: TxClient,
  subscriptionId: string,
  event: string,
): Promise<{ id: string; ctId: string | null; shouldInvalidate: boolean } | null> {
  const subscription = await tx.subscription.findUnique({
    where: { asaasSubscriptionId: subscriptionId },
  });
  if (!subscription) return null;

  const isPaid = event === 'PAYMENT_CONFIRMED' || event === 'PAYMENT_RECEIVED';
  const isOverdue = event === 'PAYMENT_OVERDUE' || event === 'PAYMENT_CHARGEBACK_REQUESTED';
  const isRefundOrDelete = event === 'PAYMENT_REFUNDED' || event === 'PAYMENT_DELETED';

  if (isPaid) {
    await tx.subscription.update({
      where: { id: subscription.id },
      data: {
        status: 'ACTIVE',
        pastDueSince: null,
        inactivatedAt: null,
        currentPeriodEnd: computeNextPeriodEnd(subscription.cycle),
      },
    });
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
    shouldInvalidate: isPaid || isOverdue || isRefundOrDelete,
  };
}
