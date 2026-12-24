import { useState } from 'react';
import type { BillingCycle, PlanTier } from '@/types/billing';
import { createCheckoutSession } from './billing.api';

function resolvePixFallbackError(invoiceUrl?: string | null): string {
  return invoiceUrl
    ? 'QR Code Pix indisponível no momento. Use o link da fatura para concluir o pagamento.'
    : 'Não foi possível gerar o QR Code Pix agora. Tente novamente em instantes.';
}

export function useCheckoutSession(planId: PlanTier, cycle: BillingCycle) {
  const [loading, setLoading] = useState(false);
  const [pixData, setPixData] = useState<{ qrCode: string; copiaECola: string; subId: string } | null>(null);
  const [cardData, setCardData] = useState<{ invoiceUrl: string; subId: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [needsCpf, setNeedsCpf] = useState(false);
  const [cpfInput, setCpfInput] = useState('');

  const applyCheckoutResult = (billingType: 'PIX' | 'CREDIT_CARD', result: Awaited<ReturnType<typeof createCheckoutSession>>) => {
    if (!result.ok) {
      if (result.code === 'CPF_REQUIRED' || result.code === 'INVALID_CPF') setNeedsCpf(true);
      setError(result.message || 'Falha na requisição.');
      return;
    }
    setNeedsCpf(false);
    if (result.pix && result.subscriptionId) {
      setPixData({ qrCode: result.pix.qrCodeBase64, copiaECola: result.pix.copiaECola, subId: result.subscriptionId });
      return;
    }
    if (billingType === 'PIX') {
      setError(resolvePixFallbackError(result.invoiceUrl));
      if (result.invoiceUrl && result.subscriptionId) setCardData({ invoiceUrl: result.invoiceUrl, subId: result.subscriptionId });
      return;
    }
    if (billingType === 'CREDIT_CARD' && result.invoiceUrl && result.subscriptionId) {
      setCardData({ invoiceUrl: result.invoiceUrl, subId: result.subscriptionId });
      window.open(result.invoiceUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const handleCreateSession = async (billingType: 'PIX' | 'CREDIT_CARD') => {
    setLoading(true); setError(null);
    try {
      const result = await createCheckoutSession({ planTier: planId, cycle, billingType, cpf: cpfInput.trim() || undefined });
      applyCheckoutResult(billingType, result);
    } catch {
      setError('Sem conexão. Verifique sua internet e tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return { loading, pixData, cardData, error, setError, needsCpf, cpfInput, setCpfInput, handleCreateSession };
}
