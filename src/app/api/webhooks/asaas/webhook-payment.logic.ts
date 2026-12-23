import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { invalidateCtAccessCache } from '@/services/ct-billing-guard';
import type { AsaasWebhookPayload } from './webhook-dedup.logic';
import { syncSubscriptionFromPayment } from './webhook-payment-sync.logic';

function shouldBlockUnderpayment(
  existingInvoice: { id: string; value: unknown } | null,
  rawPaymentValue: unknown,
  isPaid: boolean,
  event: string,
): boolean {
  if (!existingInvoice) return false;
  const expectedValue = Number(existingInvoice.value);
  const receivedValue = Number(rawPaymentValue);
  const hasMismatch =
    Number.isFinite(expectedValue) &&
    Number.isFinite(receivedValue) &&
    Math.abs(receivedValue - expectedValue) > 0.01;
  if (!hasMismatch) return false;
  logger.warn(
    `[ASAAS WEBHOOK] Divergência de valor na fatura ${existingInvoice.id}: esperado=${expectedValue}, recebido=${receivedValue}, evento=${event}`,
  );
  return isPaid && receivedValue + 0.01 < expectedValue;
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

  const invalidateCtId = await prisma.$transaction(async (tx) => {
    const existingInvoice = await tx.invoice.findUnique({
      where: { asaasPaymentId: payment.id },
    });

    const alreadyPaid =
      existingInvoice?.status === 'CONFIRMED' || existingInvoice?.status === 'RECEIVED';
    if (alreadyPaid && !isPaid && !isReversal) return null;
    if (shouldBlockUnderpayment(existingInvoice, payment.value, isPaid, event)) return null;

    const subscription = payment.subscription
      ? await syncSubscriptionFromPayment(tx, payment.subscription, event)
      : null;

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
    } else if (subscription) {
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

    return subscription?.shouldInvalidate ? subscription.ctId : null;
  });

  if (invalidateCtId) invalidateCtAccessCache(invalidateCtId);
}
