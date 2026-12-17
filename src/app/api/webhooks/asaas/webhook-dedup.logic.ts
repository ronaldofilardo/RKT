import { prisma } from '@/lib/prisma';

export interface AsaasWebhookPayload {
  id?: string;
  event: string;
  payment?: {
    id: string;
    subscription?: string;
    status: string;
    value: number;
    dueDate: string;
    billingType?: string;
    invoiceUrl?: string;
    bankSlipUrl?: string;
    externalReference?: string;
  };
  subscription?: {
    id: string;
    status: string;
  };
}

function resolveAsaasEventId(body: AsaasWebhookPayload): string {
  if (body.id) return body.id;
  if (body.payment?.id) return `${body.event}:${body.payment.id}:${body.payment.status}`;
  if (body.subscription?.id) return `${body.event}:${body.subscription.id}:${body.subscription.status}`;
  return `${body.event}:${Date.now()}`;
}

export async function acquireWebhookEvent(
  body: AsaasWebhookPayload,
): Promise<{ alreadyProcessed: boolean; eventId: string | null }> {
  const asaasEventId = resolveAsaasEventId(body);
  const existing = await prisma.asaasWebhookEvent.findUnique({ where: { asaasEventId } });
  if (existing?.processedAt) return { alreadyProcessed: true, eventId: existing.id };
  if (existing) return { alreadyProcessed: false, eventId: existing.id };

  try {
    const created = await prisma.asaasWebhookEvent.create({
      data: { asaasEventId, eventType: body.event, payloadJson: body as any, processedAt: null },
    });
    return { alreadyProcessed: false, eventId: created?.id ?? null };
  } catch (error: any) {
    if (error?.code === 'P2002') {
      const raced = await prisma.asaasWebhookEvent.findUnique({ where: { asaasEventId } });
      return { alreadyProcessed: Boolean(raced?.processedAt), eventId: raced?.id ?? null };
    }
    throw error;
  }
}

export async function markWebhookEventProcessed(eventId: string | null): Promise<void> {
  if (!eventId || typeof prisma.asaasWebhookEvent?.update !== 'function') return;
  await prisma.asaasWebhookEvent.update({
    where: { id: eventId },
    data: { processedAt: new Date(), error: null },
  });
}

export async function recordWebhookEventError(eventId: string | null, message: string): Promise<void> {
  if (!eventId || typeof prisma.asaasWebhookEvent?.update !== 'function') return;
  await prisma.asaasWebhookEvent
    .update({ where: { id: eventId }, data: { error: message.slice(0, 500) } })
    .catch(() => null);
}
