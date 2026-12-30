import { prisma } from '@/lib/prisma';
import { invalidateCtAccessCache } from '@/services/ct-billing-guard';
import { invalidateActor } from '@/services/accessService';
import { recordWebhookEventError, type AsaasWebhookPayload } from './webhook-dedup.logic';
import { syncSubscriptionFromPayment } from './webhook-payment-sync.logic';
import { syncExemptionAfterPayment } from './webhook-exemption-sync.logic';
import {
  isLatestSubscriptionInvoice,
  validatePaymentUnderpayment,
} from './webhook-payment-guards.logic';

function isAlreadyPaidInvoice(status?: string | null): boolean {
  return status === 'CONFIRMED' || status === 'RECEIVED';
}

async function upsertPaymentInvoice(
  tx: any,
  existingInvoice: any,
  subscription: { id: string } | null,
  payment: NonNullable<AsaasWebhookPayload['payment']>,
  isPaid: boolean,
) {
  if (existingInvoice) {
    await tx.invoice.update({
      where: { id: existingInvoice.id },
      data: {
        status: payment.status,
        invoiceUrl: payment.invoiceUrl ?? existingInvoice.invoiceUrl,
        bankSlipUrl: payment.bankSlipUrl ?? existingInvoice.bankSlipUrl,
        ...(isPaid ? { paidAt: new Date() } : {}),
      },
    });
    return;
  }
  if (!subscription) return;
  await tx.invoice.create({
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

async function handlePaymentTransaction(
  tx: any,
  payment: NonNullable<AsaasWebhookPayload['payment']>,
  event: string,
  isPaid: boolean,
  isReversal: boolean,
) {
  const existingInvoice = await tx.invoice.findUnique({ where: { asaasPaymentId: payment.id } });
  const wasAlreadyPaid = isAlreadyPaidInvoice(existingInvoice?.status);
  if (wasAlreadyPaid && !isPaid && !isReversal) return null;

  const prefetched = payment.subscription
    ? await tx.subscription.findUnique({ where: { asaasSubscriptionId: payment.subscription } })
    : null;
  const rejectedReason = await validatePaymentUnderpayment(existingInvoice, prefetched, payment, isPaid, event);
  if (rejectedReason) return { rejectedReason, ctId: null, userId: null, wasAlreadyPaid };

  const isLatest = isReversal ? await isLatestSubscriptionInvoice(tx, payment.subscription, existingInvoice?.id) : true;
  const subscription = payment.subscription && !(isPaid && wasAlreadyPaid)
    ? await syncSubscriptionFromPayment(tx, payment.subscription, event, { isLatestInvoice: isLatest, prefetched })
    : null;
  await upsertPaymentInvoice(tx, existingInvoice, subscription, payment, isPaid);
  return {
    rejectedReason: null,
    ctId: subscription?.shouldInvalidate ? subscription.ctId : null,
    userId: subscription?.invalidateUserId ?? null,
    wasAlreadyPaid,
  };
}

export async function processWebhookPaymentEvent(
  payment: NonNullable<AsaasWebhookPayload['payment']>,
  event: string,
  eventId?: string | null,
) {
  const isPaid = event === 'PAYMENT_CONFIRMED' || event === 'PAYMENT_RECEIVED';
  const isReversal = event === 'PAYMENT_REFUNDED' || event === 'PAYMENT_DELETED' || event === 'PAYMENT_CHARGEBACK_REQUESTED';
  const outcome = await prisma.$transaction((tx) => handlePaymentTransaction(tx, payment, event, isPaid, isReversal));
  if (outcome?.rejectedReason && eventId) await recordWebhookEventError(eventId, `${outcome.rejectedReason}:${payment.id}`);
  if (!outcome?.rejectedReason && isPaid && !outcome?.wasAlreadyPaid && payment.subscription) {
    await syncExemptionAfterPayment(payment.subscription).catch(() => null);
  }
  if (outcome?.userId) invalidateActor(outcome.userId);
  if (outcome?.ctId) invalidateCtAccessCache(outcome.ctId);
}
