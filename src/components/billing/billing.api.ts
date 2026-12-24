import type { BillingCycle, PlanDefinition, PlanTier } from '@/types/billing';

export async function fetchBillingPlansCatalog(): Promise<PlanDefinition[]> {
  if (typeof fetch !== 'function') return [];
  const res = await fetch('/api/billing/plans');
  if (!res || !res.ok) throw new Error('load_failed');
  const json = await res.json();
  return Array.isArray(json?.items) ? (json.items as PlanDefinition[]) : [];
}

export interface CheckoutSessionResult {
  ok: boolean;
  code?: string;
  message?: string;
  subscriptionId?: string;
  invoiceUrl?: string;
  pix?: { qrCodeBase64: string; copiaECola: string };
}

export async function createCheckoutSession(input: {
  planTier: PlanTier;
  cycle: BillingCycle;
  billingType: 'PIX' | 'CREDIT_CARD';
  cpf?: string;
}): Promise<CheckoutSessionResult> {
  const res = await fetch('/api/checkout/create-session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      code: json.details?.code ?? json.error,
      message: json.message || 'Falha na requisição.',
    };
  }
  return {
    ok: true,
    subscriptionId: json.data?.subscriptionId,
    invoiceUrl: json.data?.invoiceUrl,
    pix: json.data?.pix,
  };
}
