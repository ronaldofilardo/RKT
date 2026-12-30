import { logger } from '@/lib/logger';
import { fetchAllPlans } from '@/core/billing/plans-repository';
import type { AsaasWebhookPayload } from './webhook-dedup.logic';

export function shouldBlockUnderpayment(
  expectedValue: number,
  invoiceRef: string,
  rawPaymentValue: unknown,
  isPaid: boolean,
  event: string,
): boolean {
  const receivedValue = Number(rawPaymentValue);
  const hasMismatch =
    Number.isFinite(expectedValue) &&
    Number.isFinite(receivedValue) &&
    Math.abs(receivedValue - expectedValue) > 0.01;
  if (!hasMismatch) return false;
  logger.warn(
    `[ASAAS WEBHOOK] Divergência de valor na fatura ${invoiceRef}: esperado=${expectedValue}, recebido=${receivedValue}, evento=${event}`,
  );
  return isPaid && receivedValue + 0.01 < expectedValue;
}

export async function isLatestSubscriptionInvoice(
  tx: any,
  subscriptionId: string | undefined,
  invoiceId: string | undefined,
): Promise<boolean> {
  if (!subscriptionId || !invoiceId || typeof tx.invoice?.findFirst !== 'function') return true;
  const latest = await tx.invoice.findFirst({
    where: { subscription: { asaasSubscriptionId: subscriptionId } },
    orderBy: { dueDate: 'desc' },
    select: { id: true },
  });
  return !latest || latest.id === invoiceId;
}

export async function isFirstInvoiceUnderpaid(
  subscription: { planTier?: string | null; cycle?: string | null; effectiveValue?: unknown } | null,
  payment: NonNullable<AsaasWebhookPayload['payment']>,
  event: string,
): Promise<boolean> {
  if (!subscription?.planTier) return false;
  const overrideValue = subscription.effectiveValue !== null && subscription.effectiveValue !== undefined
    ? Number(subscription.effectiveValue)
    : NaN;
  if (Number.isFinite(overrideValue) && overrideValue > 0) {
    return shouldBlockUnderpayment(overrideValue, payment.id, payment.value, true, event);
  }
  const plans = await fetchAllPlans();
  const plan = plans.find((p) => p.id === subscription.planTier);
  const expected = plan ? (subscription.cycle === 'YEARLY' ? plan.yearlyPrice : plan.monthlyPrice) : NaN;
  return Number.isFinite(expected) && shouldBlockUnderpayment(expected, payment.id, payment.value, true, event);
}

export async function validatePaymentUnderpayment(
  existingInvoice: { id: string; value: unknown } | null,
  prefetched: { planTier?: string | null; cycle?: string | null; effectiveValue?: unknown } | null,
  payment: NonNullable<AsaasWebhookPayload['payment']>,
  isPaid: boolean,
  event: string,
): Promise<string | null> {
  if (existingInvoice && shouldBlockUnderpayment(Number(existingInvoice.value), existingInvoice.id, payment.value, isPaid, event)) {
    return 'UNDERPAYMENT_EXISTING_INVOICE';
  }
  if (!existingInvoice && isPaid && await isFirstInvoiceUnderpaid(prefetched, payment, event)) {
    return 'UNDERPAYMENT_FIRST_INVOICE';
  }
  return null;
}
