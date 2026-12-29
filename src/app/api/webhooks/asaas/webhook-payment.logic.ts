import { prisma } from '@/lib/prisma';
import { invalidateCtAccessCache } from '@/services/ct-billing-guard';
import { invalidateActor } from '@/services/accessService';
import { recordWebhookEventError, type AsaasWebhookPayload } from './webhook-dedup.logic';
import { syncSubscriptionFromPayment } from './webhook-payment-sync.logic';
import { syncExemptionAfterPayment } from './webhook-exemption-sync.logic';
import {
  isFirstInvoiceUnderpaid,
  isLatestSubscriptionInvoice,
  shouldBlockUnderpayment,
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

export async function processWebhookPaymentEvent(
  payment: NonNullable<AsaasWebhookPayload['payment']>,
  event: string,
  eventId?: string | null,
) {
  const isPaid = event === 'PAYMENT_CONFIRMED' || event === 'PAYMENT_RECEIVED';
  const isReversal = event === 'PAYMENT_REFUNDED' || event === 'PAYMENT_DELETED' || event === 'PAYMENT_CHARGEBACK_REQUESTED';

  const outcome = await prisma.$transaction(async (tx) => {
    const existingInvoice = await tx.invoice.findUnique({ where: { asaasPaymentId: payment.id } });
    if (isAlreadyPaidInvoice(existingInvoice?.status) && !isPaid && !isReversal) return null;
    if (existingInvoice && shouldBlockUnderpayment(Number(existingInvoice.value), existingInvoice.id, payment.value, isPaid, event)) {
      return { rejectedReason: 'UNDERPAYMENT_EXISTING_INVOICE', ctId: null, userId: null };
    }

    const prefetched = payment.subscription
      ? await tx.subscription.findUnique({ where: { asaasSubscriptionId: payment.subscription } })
      : null;

    if (!existingInvoice && isPaid && await isFirstInvoiceUnderpaid(prefetched, payment, event)) {
      return { rejectedReason: 'UNDERPAYMENT_FIRST_INVOICE', ctId: null, userId: null };
    }

    const isLatest = isReversal
      ? await isLatestSubscriptionInvoice(tx, payment.subscription, existingInvoice?.id)
      : true;
    const subscription = payment.subscription
      ? await syncSubscriptionFromPayment(tx, payment.subscription, event, { isLatestInvoice: isLatest, prefetched })
      : null;

    await upsertPaymentInvoice(tx, existingInvoice, subscription, payment, isPaid);
    return {
      rejectedReason: null,
      ctId: subscription?.shouldInvalidate ? subscription.ctId : null,
      userId: subscription?.invalidateUserId ?? null,
    };
  });

  if (outcome?.rejectedReason && eventId) {
    await recordWebhookEventError(eventId, `${outcome.rejectedReason}:${payment.id}`);
  }
  if (!outcome?.rejectedReason && isPaid && payment.subscription) {
    await syncExemptionAfterPayment(payment.subscription).catch(() => null);
  }
  if (outcome?.userId) invalidateActor(outcome.userId);
  if (outcome?.ctId) invalidateCtAccessCache(outcome.ctId);
}
