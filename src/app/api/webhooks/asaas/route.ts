import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAsaasWebhookToken } from '@/lib/asaas/asaas-config';
import { safeCompareTokens } from '@/lib/asaas/asaas-webhook-auth';
import {
  acquireWebhookEvent,
  markWebhookEventProcessed,
  recordWebhookEventError,
  type AsaasWebhookPayload,
} from './webhook-dedup.logic';
import { processWebhookPaymentEvent } from './webhook-payment.logic';
import { processWebhookSubscriptionEvent } from './webhook-subscription.logic';

const WebhookBodySchema = z.object({
  id: z.string().optional(),
  event: z.string().min(1),
  payment: z.object({
    id: z.string().min(1),
    subscription: z.string().optional(),
    status: z.string().min(1),
    value: z.number(),
    dueDate: z.string().min(1),
    billingType: z.string().optional(),
    invoiceUrl: z.string().optional(),
    bankSlipUrl: z.string().optional(),
    externalReference: z.string().optional(),
  }).optional(),
  subscription: z.object({
    id: z.string().min(1),
    status: z.string().min(1),
  }).optional(),
}).passthrough();

export async function POST(req: NextRequest) {
  let eventId: string | null = null;
  try {
    const tokenEsperado = getAsaasWebhookToken();
    const tokenRecebido = (req.headers.get('asaas-access-token') ?? '').trim();

    const isAutenticado =
      Boolean(tokenEsperado) &&
      Boolean(tokenRecebido) &&
      safeCompareTokens(tokenRecebido, tokenEsperado);

    if (!isAutenticado) {
      return NextResponse.json(
        { error: 'Token de webhook inválido ou não configurado.' },
        { status: 401 },
      );
    }

    const rawBody = await req.json().catch(() => null);
    const parsed = WebhookBodySchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json({ ok: true });
    }
    const body = parsed.data as AsaasWebhookPayload;

    const acquired = await acquireWebhookEvent(body);
    eventId = acquired.eventId;
    if (acquired.alreadyProcessed) {
      return NextResponse.json({ ok: true, repetido: true });
    }

    if (body.payment) {
      await processWebhookPaymentEvent(body.payment, body.event, eventId);
    } else if (body.subscription) {
      await processWebhookSubscriptionEvent(body.subscription, body.event);
    }

    await markWebhookEventProcessed(eventId);
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    await recordWebhookEventError(eventId, err?.message || 'Erro interno no webhook');
    console.error('[Asaas Webhook Error]:', err);
    return NextResponse.json(
      { error: 'INTERNAL_ERROR', message: 'Erro interno no webhook' },
      { status: 500 },
    );
  }
}
