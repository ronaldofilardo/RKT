import { NextRequest, NextResponse } from 'next/server';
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

    const body = (await req.json().catch(() => null)) as AsaasWebhookPayload | null;
    if (!body?.event) {
      return NextResponse.json({ ok: true });
    }

    const acquired = await acquireWebhookEvent(body);
    eventId = acquired.eventId;
    if (acquired.alreadyProcessed) {
      return NextResponse.json({ ok: true, repetido: true });
    }

    if (body.payment) {
      await processWebhookPaymentEvent(body.payment, body.event);
    } else if (body.subscription) {
      await processWebhookSubscriptionEvent(body.subscription, body.event);
    }

    await markWebhookEventProcessed(eventId);
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    await recordWebhookEventError(eventId, err?.message || 'Erro interno no webhook');
    console.error('[Asaas Webhook Error]:', err);
    return NextResponse.json(
      { error: 'INTERNAL_ERROR', message: err?.message || 'Erro interno no webhook' },
      { status: 500 },
    );
  }
}
