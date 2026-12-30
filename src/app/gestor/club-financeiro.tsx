'use client';

import { useEffect, useState } from 'react';
import type { BillingAccountState } from '@/types/billing';
import { formatBillingType, formatBrl, formatFeeDiscountSummary, formatPlanName } from '@/components/billing/billing-formatters.logic';
import { ClubInvoicesTable, formatBillingDate, type BillingInvoice } from './club-invoices-table';
import { ClubFinanceiroNotice } from './club-financeiro-notice';
import { ClubBillingStatusBanner } from './club-billing-status-banner';
import { fetchGestorBilling } from './club-panels.api';

interface BillingData {
  billingState: BillingAccountState;
  subscription: {
    planTier: string;
    cycle: 'MONTHLY' | 'YEARLY';
    effectiveValue?: string | null;
    paymentMethod?: string | null;
    currentPeriodEnd: string | null;
    pastDueSince: string | null;
  } | null;
  invoices: BillingInvoice[];
}

/** Sub-aba Financeiro — plano, forma de pagamento, faturas e status do clube. */
export function ClubFinanceiro() {
  const [data, setData] = useState<BillingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void fetchGestorBilling<BillingData>()
      .then(setData)
      .catch((e) => setError(e instanceof Error ? e.message : 'Erro ao carregar dados financeiros'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-6"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-telemetry-blue" /></div>;
  if (error) return <div className="p-4 bg-telemetry-error/10 border border-telemetry-error/20 text-telemetry-error rounded-lg text-sm">{error}</div>;
  if (!data) return null;

  const { billingState, subscription, invoices } = data;
  const cycleLabel = subscription?.cycle === 'YEARLY' ? 'Anual' : 'Mensal';
  const discountSummary = formatFeeDiscountSummary(billingState.activeFeeDiscount);

  return (
    <div className="space-y-6">
      <ClubBillingStatusBanner billingState={billingState} pastDueSince={subscription?.pastDueSince} />
      <ClubFinanceiroNotice status={billingState.status} />

      <section className="bg-telemetry-card rounded-xl border border-telemetry-border/20 p-5 space-y-4">
        <h3 className="text-sm font-semibold text-telemetry-text-primary uppercase tracking-wide">Plano Atual</h3>
        {subscription ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div><p className="text-xs text-telemetry-text-muted">Plano</p><p className="text-sm font-semibold text-telemetry-text-primary">{formatPlanName(subscription.planTier)}</p></div>
            <div><p className="text-xs text-telemetry-text-muted">Ciclo</p><p className="text-sm font-semibold text-telemetry-text-primary">{cycleLabel}</p></div>
            <div><p className="text-xs text-telemetry-text-muted">Forma de pagamento</p><p className="text-sm font-semibold text-telemetry-text-primary">{formatBillingType(subscription.paymentMethod)}</p></div>
            <div><p className="text-xs text-telemetry-text-muted">Valor</p><p className="text-sm font-semibold text-telemetry-text-primary">{formatBrl(subscription.effectiveValue)}</p></div>
            <div><p className="text-xs text-telemetry-text-muted">Próximo vencimento</p><p className="text-sm font-semibold text-telemetry-text-primary">{formatBillingDate(subscription.currentPeriodEnd)}</p></div>
            <div><p className="text-xs text-telemetry-text-muted">Situação</p><p className="text-sm font-semibold text-telemetry-text-primary">{billingState.message}</p></div>
          </div>
        ) : (
          <p className="text-sm text-telemetry-text-muted">Nenhum plano ativo. {billingState.message}</p>
        )}
        {discountSummary && (
          <p className="text-xs text-telemetry-blue-light bg-telemetry-blue/10 border border-telemetry-blue/25 rounded-lg px-3 py-2">
            Benefício ativo: <strong>{discountSummary}</strong>
          </p>
        )}
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-semibold text-telemetry-text-primary uppercase tracking-wide">Histórico de Faturas</h3>
        <ClubInvoicesTable invoices={invoices} />
      </section>
    </div>
  );
}
