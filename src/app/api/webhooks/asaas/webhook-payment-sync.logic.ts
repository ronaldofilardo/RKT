import type { Prisma } from '@prisma/client';
import { resolvePlanTarget } from '@/core/billing/plan-target-rules';

type TxClient = Pick<Prisma.TransactionClient, 'subscription'> & Partial<Pick<Prisma.TransactionClient, 'user'>>;

function computeNextPeriodEnd(cycle?: string | null, currentPeriodEnd?: Date | null, now: Date = new Date()): Date {
  // Onda 2.2: preserva dias/meses já pagos em renovação antecipada.
  const base = currentPeriodEnd && currentPeriodEnd.getTime() > now.getTime() ? new Date(currentPeriodEnd) : new Date(now);
  if (cycle === 'YEARLY') base.setFullYear(base.getFullYear() + 1);
  else base.setMonth(base.getMonth() + 1);
  return base;
}

function classifyPaymentEvent(event: string, isLatestInvoice?: boolean): 'PAID' | 'OVERDUE' | 'REFUND' | null {
  if (event === 'PAYMENT_CONFIRMED' || event === 'PAYMENT_RECEIVED') return 'PAID';
  if (event === 'PAYMENT_OVERDUE' || event === 'PAYMENT_CHARGEBACK_REQUESTED') return 'OVERDUE';
  if ((event === 'PAYMENT_REFUNDED' || event === 'PAYMENT_DELETED') && isLatestInvoice !== false) return 'REFUND';
  return null;
}

async function applyPaidSubscription(tx: TxClient, subscription: any): Promise<string | null> {
  await tx.subscription.update({
    where: { id: subscription.id },
    data: { status: 'ACTIVE', pastDueSince: null, inactivatedAt: null, currentPeriodEnd: computeNextPeriodEnd(subscription.cycle, subscription.currentPeriodEnd) },
  });
  const isGuardianPlan = Boolean(subscription.userId && subscription.planTier && resolvePlanTarget(subscription.planTier) === 'RESPONSAVEL');
  if (!isGuardianPlan || typeof tx.user?.update !== 'function') return null;
  await tx.user.update({ where: { id: subscription.userId }, data: { canOperate: true } });
  return subscription.userId;
}

export async function syncSubscriptionFromPayment(
  tx: TxClient,
  subscriptionId: string,
  event: string,
  options?: { isLatestInvoice?: boolean; prefetched?: any },
) {
  const subscription = options?.prefetched ?? await tx.subscription.findUnique({ where: { asaasSubscriptionId: subscriptionId } });
  if (!subscription) return null;

  const kind = classifyPaymentEvent(event, options?.isLatestInvoice);
  let invalidateUserId: string | null = null;
  if (kind === 'PAID') {
    invalidateUserId = await applyPaidSubscription(tx, subscription);
  } else if (kind === 'OVERDUE') {
    await tx.subscription.update({ where: { id: subscription.id }, data: { status: 'PAST_DUE', pastDueSince: subscription.pastDueSince ?? new Date() } });
  } else if (kind === 'REFUND') {
    await tx.subscription.update({ where: { id: subscription.id }, data: { status: 'CANCELED', rescissionReason: event } });
  }

  return {
    id: subscription.id, ctId: subscription.ctId ?? null, planTier: subscription.planTier ?? null,
    cycle: subscription.cycle ?? null, shouldInvalidate: kind !== null, invalidateUserId,
  };
}
