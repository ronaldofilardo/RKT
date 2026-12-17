import { prisma } from '@/lib/prisma';
import { invalidateCtAccessCache } from '@/services/ct-billing-guard';
import type { AsaasWebhookPayload } from './webhook-dedup.logic';

function computeNextPeriodEnd(cycle?: string | null, from: Date = new Date()): Date {
  const next = new Date(from);
  if (cycle === 'YEARLY') next.setFullYear(next.getFullYear() + 1);
  else next.setMonth(next.getMonth() + 1);
  return next;
}

async function syncSubscriptionFromPayment(
  subscriptionId: string,
  event: string,
) {
  const subscription = await prisma.subscription.findUnique({
    where: { asaasSubscriptionId: subscriptionId },
  });
  if (!subscription) return null;

  const isPaid = event === 'PAYMENT_CONFIRMED' || event === 'PAYMENT_RECEIVED';
  const isOverdue = event === 'PAYMENT_OVERDUE' || event === 'PAYMENT_CHARGEBACK_REQUESTED';
  const isRefundOrDelete = event === 'PAYMENT_REFUNDED' || event === 'PAYMENT_DELETED';

  if (isPaid) {
    await prisma.subscription.update({
      where: { id: subscription.id },
      data: {
        status: 'ACTIVE',
        pastDueSince: null,
        inactivatedAt: null,
        currentPeriodEnd: computeNextPeriodEnd(subscription.cycle),
      },
    });
  } else if (isOverdue) {
    await prisma.subscription.update({
      where: { id: subscription.id },
      data: { status: 'PAST_DUE', pastDueSince: subscription.pastDueSince ?? new Date() },
    });
  } else if (isRefundOrDelete) {
    await prisma.subscription.update({
      where: { id: subscription.id },
      data: { status: 'CANCELED', rescissionReason: event },
    });
  }

  if ((isPaid || isOverdue || isRefundOrDelete) && subscription.ctId) {
    invalidateCtAccessCache(subscription.ctId);
  }
  return subscription;
}

export async function processWebhookPaymentEvent(
  payment: NonNullable<AsaasWebhookPayload['payment']>,
  event: string,
) {
  const isPaid = event === 'PAYMENT_CONFIRMED' || event === 'PAYMENT_RECEIVED';
  const isReversal =
    event === 'PAYMENT_REFUNDED' ||
    event === 'PAYMENT_DELETED' ||
    event === 'PAYMENT_CHARGEBACK_REQUESTED';

  const subscription = payment.subscription
    ? await syncSubscriptionFromPayment(payment.subscription, event)
    : null;

  const existingInvoice = await prisma.invoice.findUnique({
    where: { asaasPaymentId: payment.id },
  });

  if (existingInvoice) {
    const jaEstavaPaga =
      existingInvoice.status === 'CONFIRMED' || existingInvoice.status === 'RECEIVED';
    if (jaEstavaPaga && !isPaid && !isReversal) return;

    await prisma.invoice.update({
      where: { id: existingInvoice.id },
      data: {
        status: payment.status,
        invoiceUrl: payment.invoiceUrl ?? existingInvoice.invoiceUrl,
        bankSlipUrl: payment.bankSlipUrl ?? existingInvoice.bankSlipUrl,
        ...(isPaid ? { paidAt: new Date() } : {}),
      },
    });
  } else if (subscription) {
    await prisma.invoice.create({
      data: {
        subscriptionId: subscription.id,
        asaasPaymentId: payment.id,
        value: payment.value,
        dueDate: new Date(payment.dueDate),
        status: payment.status,
        billingType: payment.billingType,
        invoiceUrl: payment.invoiceUrl,
        bankSlipUrl: payment.bankSlipUrl,
        ...(isPaid ? { paidAt: new Date() } : {}),
      },
    });
  }
}
