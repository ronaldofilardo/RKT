'use client';

import React, { useEffect, useState } from 'react';
import type { PlanDefinition, PlanTier, BillingCycle } from '@/types/billing';
import { BILLING_PLANS } from '@/core/billing/billing-plans';
import { CheckoutPixView } from './checkout-pix-view';
import { CheckoutCardHostedView } from './checkout-card-hosted-view';
import { CheckoutCpfPrompt } from './checkout-cpf-prompt';
import { useCheckoutPolling } from './use-checkout-polling';

interface CheckoutModalProps {
  isOpen: boolean;
  planId: PlanTier;
  cycle: BillingCycle;
  onClose: () => void;
  onSuccess: () => void;
}

export function CheckoutModal({ isOpen, planId, cycle, onClose, onSuccess }: CheckoutModalProps) {
  const [tab, setTab] = useState<'PIX' | 'CARD'>('PIX');
  const [loading, setLoading] = useState(false);
  const [pixData, setPixData] = useState<{ qrCode: string; copiaECola: string; subId: string } | null>(null);
  const [cardData, setCardData] = useState<{ invoiceUrl: string; subId: string } | null>(null);
  const [paid, setPaid] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [needsCpf, setNeedsCpf] = useState(false);
  const [cpfInput, setCpfInput] = useState('');
  const [catalog, setCatalog] = useState<PlanDefinition[]>(BILLING_PLANS);

  useEffect(() => {
    if (!isOpen || typeof fetch !== 'function') return;
    let active = true;
    fetch('/api/billing/plans')
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (active && Array.isArray(json?.items) && json.items.length > 0) setCatalog(json.items);
      })
      .catch(() => null);
    return () => { active = false; };
  }, [isOpen]);

  const plan = catalog.find((p) => p.id === planId);
  const value = plan ? (cycle === 'MONTHLY' ? plan.monthlyPrice : plan.yearlyPrice) : 0;
  const activeSubId = pixData?.subId || cardData?.subId;

  useCheckoutPolling(activeSubId, paid, () => setPaid(true), onSuccess, (msg) => setError(msg));

  const handleCreateSession = async (billingType: 'PIX' | 'CREDIT_CARD') => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/checkout/create-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planTier: planId, cycle, billingType, cpf: cpfInput.trim() || undefined }),
      });
      const json = await res.json();
      if (!res.ok) {
        const code = json.details?.code ?? json.error;
        if (code === 'CPF_REQUIRED' || code === 'INVALID_CPF') setNeedsCpf(true);
        setError(json.message || 'Falha na requisição.');
        return;
      }
      setNeedsCpf(false);
      if (json.data?.pix) {
        setPixData({ qrCode: json.data.pix.qrCodeBase64, copiaECola: json.data.pix.copiaECola, subId: json.data.subscriptionId });
      } else if (billingType === 'PIX') {
        setError(json.data?.invoiceUrl
          ? 'QR Code Pix indisponível no momento. Use o link da fatura para concluir o pagamento.'
          : 'Não foi possível gerar o QR Code Pix agora. Tente novamente em instantes.');
        if (json.data?.invoiceUrl) {
          setCardData({ invoiceUrl: json.data.invoiceUrl, subId: json.data.subscriptionId });
        }
      }
      if (billingType === 'CREDIT_CARD' && json.data?.invoiceUrl) {
        setCardData({ invoiceUrl: json.data.invoiceUrl, subId: json.data.subscriptionId });
        window.open(json.data.invoiceUrl, '_blank', 'noopener,noreferrer');
      }
    } catch {
      setError('Sem conexão. Verifique sua internet e tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !plan) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-md bg-telemetry-surface border border-telemetry-border rounded-xl shadow-2xl p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-telemetry-border pb-2.5">
          <h2 className="text-sm font-semibold text-telemetry-text-primary">Checkout Asaas — {plan.name}</h2>
          <button type="button" onClick={onClose} className="text-telemetry-text-secondary hover:text-telemetry-text-primary text-sm p-1">✕</button>
        </div>
        {paid ? (
          <div className="text-center py-6 space-y-2">
            <span className="text-4xl text-telemetry-volt">✓</span>
            <p className="font-semibold text-telemetry-text-primary">Assinatura confirmada!</p>
            <p className="text-xs text-telemetry-text-secondary">Seu plano está ativo. Liberando acesso ilimitado...</p>
          </div>
        ) : (
          <div className="space-y-3">
            <CheckoutCpfPrompt error={error} needsCpf={needsCpf} cpf={cpfInput} onCpfChange={setCpfInput} />
            <div className="grid grid-cols-2 gap-1 p-1 bg-telemetry-base rounded border border-telemetry-border text-xs">
              <button type="button" onClick={() => setTab('PIX')} className={`py-1.5 rounded font-medium transition-colors ${tab === 'PIX' ? 'bg-telemetry-surface text-telemetry-text-primary shadow-sm' : 'text-telemetry-text-secondary hover:text-telemetry-text-primary'}`}>⚡ Pix Instantâneo</button>
              <button type="button" onClick={() => setTab('CARD')} className={`py-1.5 rounded font-medium transition-colors ${tab === 'CARD' ? 'bg-telemetry-surface text-telemetry-text-primary shadow-sm' : 'text-telemetry-text-secondary hover:text-telemetry-text-primary'}`}>💳 Cartão Recorrente</button>
            </div>
            {tab === 'PIX' ? (
              <CheckoutPixView pixData={pixData} loading={loading} value={value} cycle={cycle} onGeneratePix={() => handleCreateSession('PIX')} />
            ) : (
              <CheckoutCardHostedView invoiceUrl={cardData?.invoiceUrl ?? null} loading={loading} value={value} cycle={cycle} onStartCheckout={() => handleCreateSession('CREDIT_CARD')} />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
