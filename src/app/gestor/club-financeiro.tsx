'use client';

import { useEffect, useState } from 'react';
import type { BillingAccountState } from '@/types/billing';
import { ClubInvoicesTable, formatBillingDate, type BillingInvoice } from './club-invoices-table';
import { ClubFinanceiroNotice } from './club-financeiro-notice';
import { fetchGestorBilling } from './club-panels.api';

interface BillingData {
  billingState: BillingAccountState;
  subscription: {
    planTier: string;
    cycle: 'MONTHLY' | 'YEARLY';
    currentPeriodEnd: string | null;
    pastDueSince: string | null;
  } | null;
  invoices: BillingInvoice[];
}

function BillingStatusBanner({ billingState, pastDueSince }: { billingState: BillingAccountState; pastDueSince?: string | null }) {
  if (billingState.status === 'ACTIVE' || billingState.status === 'EXEMPT') return null;

  if (billingState.status === 'PAST_DUE') {
    const sinceText = pastDueSince ? ` (desde ${formatBillingDate(pastDueSince)})` : '';
    return (
      <div className="rounded-lg border border-orange-500/40 bg-orange-500/10 p-4 text-sm text-orange-400">
        <strong>Pagamento em atraso{sinceText}.</strong> {billingState.message}
      </div>
    );
  }

  if (billingState.status === 'EXPIRED') {
    return (
      <div className="rounded-lg border border-telemetry-error/40 bg-telemetry-error/10 p-4 text-sm text-telemetry-error">
        <strong>Acesso expirado.</strong> {billingState.message} Entre em contato para regularizar.
      </div>
    );
  }

  if (billingState.status === 'FREE_TRIAL' || billingState.status === 'LAST_FREE') {
    return (
      <div className="rounded-lg border border-telemetry-blue/40 bg-telemetry-blue/10 p-4 text-sm text-telemetry-blue-light">
        <strong>Período de teste.</strong> {billingState.message}
      </div>
    );
  }

  return null;
}

/** Sub-aba Financeiro — plano, faturas e status de pagamento do clube. */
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
  if (error)   return <div className="p-4 bg-telemetry-error/10 border border-telemetry-error/20 text-telemetry-error rounded-lg text-sm">{error}</div>;
  if (!data)   return null;

  const { billingState, subscription, invoices } = data;
  const cycleLabel = subscription?.cycle === 'YEARLY' ? 'Anual' : 'Mensal';

  return (
    <div className="space-y-6">
      <BillingStatusBanner billingState={billingState} pastDueSince={subscription?.pastDueSince} />
      <ClubFinanceiroNotice status={billingState.status} />

      <section className="bg-telemetry-card rounded-xl border border-telemetry-border/20 p-5 space-y-4">
        <h3 className="text-sm font-semibold text-telemetry-text-primary uppercase tracking-wide">Plano Atual</h3>
        {subscription ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div><p className="text-xs text-telemetry-text-muted">Plano</p><p className="text-sm font-semibold text-telemetry-text-primary">{subscription.planTier}</p></div>
            <div><p className="text-xs text-telemetry-text-muted">Ciclo</p><p className="text-sm font-semibold text-telemetry-text-primary">{cycleLabel}</p></div>
            <div><p className="text-xs text-telemetry-text-muted">Próximo vencimento</p><p className="text-sm font-semibold text-telemetry-text-primary">{formatBillingDate(subscription.currentPeriodEnd)}</p></div>
            <div><p className="text-xs text-telemetry-text-muted">Situação</p><p className="text-sm font-semibold text-telemetry-text-primary">{billingState.message}</p></div>
          </div>
        ) : (
          <p className="text-sm text-telemetry-text-muted">Nenhum plano ativo. {billingState.message}</p>
        )}
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-semibold text-telemetry-text-primary uppercase tracking-wide">Histórico de Faturas</h3>
        <ClubInvoicesTable invoices={invoices} />
      </section>
    </div>
  );
}
