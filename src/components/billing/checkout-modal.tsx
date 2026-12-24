'use client';

import React, { useEffect, useState } from 'react';
import type { PlanDefinition, PlanTier, BillingCycle } from '@/types/billing';
import { BILLING_PLANS } from '@/core/billing/billing-plans';
import { CheckoutPixView } from './checkout-pix-view';
import { CheckoutCardHostedView } from './checkout-card-hosted-view';
import { CheckoutCpfPrompt } from './checkout-cpf-prompt';
import { useCheckoutPolling } from './use-checkout-polling';
import { useCheckoutSession } from './use-checkout-session';
import { fetchBillingPlansCatalog } from './billing.api';

interface CheckoutModalProps {
  isOpen: boolean;
  planId: PlanTier;
  cycle: BillingCycle;
  onClose: () => void;
  onSuccess: () => void;
}

export function CheckoutModal({ isOpen, planId, cycle, onClose, onSuccess }: CheckoutModalProps) {
  const [tab, setTab] = useState<'PIX' | 'CARD'>('PIX');
  const [paid, setPaid] = useState(false);
  const [catalog, setCatalog] = useState<PlanDefinition[]>(BILLING_PLANS);
  const session = useCheckoutSession(planId, cycle);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    void fetchBillingPlansCatalog()
      .then((items) => { if (active && items.length > 0) setCatalog(items); })
      .catch(() => null);
    return () => { active = false; };
  }, [isOpen]);

  const plan = catalog.find((p) => p.id === planId);
  const value = plan ? (cycle === 'MONTHLY' ? plan.monthlyPrice : plan.yearlyPrice) : 0;
  const activeSubId = session.pixData?.subId || session.cardData?.subId;

  useCheckoutPolling(activeSubId, paid, () => setPaid(true), onSuccess, (msg) => session.setError(msg));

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
            <CheckoutCpfPrompt error={session.error} needsCpf={session.needsCpf} cpf={session.cpfInput} onCpfChange={session.setCpfInput} />
            <div className="grid grid-cols-2 gap-1 p-1 bg-telemetry-base rounded border border-telemetry-border text-xs">
              <button type="button" onClick={() => setTab('PIX')} className={`py-1.5 rounded font-medium transition-colors ${tab === 'PIX' ? 'bg-telemetry-surface text-telemetry-text-primary shadow-sm' : 'text-telemetry-text-secondary hover:text-telemetry-text-primary'}`}>⚡ Pix Instantâneo</button>
              <button type="button" onClick={() => setTab('CARD')} className={`py-1.5 rounded font-medium transition-colors ${tab === 'CARD' ? 'bg-telemetry-surface text-telemetry-text-primary shadow-sm' : 'text-telemetry-text-secondary hover:text-telemetry-text-primary'}`}>💳 Cartão Recorrente</button>
            </div>
            {tab === 'PIX' ? (
              <CheckoutPixView pixData={session.pixData} loading={session.loading} value={value} cycle={cycle} onGeneratePix={() => session.handleCreateSession('PIX')} />
            ) : (
              <CheckoutCardHostedView invoiceUrl={session.cardData?.invoiceUrl ?? null} loading={session.loading} value={value} cycle={cycle} onStartCheckout={() => session.handleCreateSession('CREDIT_CARD')} />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
