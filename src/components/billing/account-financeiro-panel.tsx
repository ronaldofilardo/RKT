'use client';

import { useCallback, useEffect, useState } from 'react';
import type { MyBillingPayload } from '@/app/api/billing/me/my-billing.types';
import { ClubInvoicesTable } from '@/app/gestor/club-invoices-table';
import { ClubBillingStatusBanner } from '@/app/gestor/club-billing-status-banner';
import { SubscriptionCancelSection } from './subscription-cancel-section';
import { AccountFinanceiroSummary } from './account-financeiro-summary';

interface AccountFinanceiroPanelProps {
  onOpenPlans?: () => void;
  onMinorBlocked?: () => void;
}

export function AccountFinanceiroPanel({ onOpenPlans, onMinorBlocked }: AccountFinanceiroPanelProps) {
  const [data, setData] = useState<MyBillingPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const res = await fetch('/api/billing/me', { cache: 'no-store' });
      const body = await res.json().catch(() => ({}));
      if (res.status === 403 && body?.details?.code === 'MINOR_NO_BILLING') {
        onMinorBlocked?.();
        setError('Contas de menores tutelados não possuem módulo financeiro.');
        return;
      }
      if (!res.ok) throw new Error(body?.message || 'Erro ao carregar dados financeiros.');
      setData(body as MyBillingPayload);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar dados financeiros.');
    } finally {
      setLoading(false);
    }
  }, [onMinorBlocked]);

  useEffect(() => { void load(); }, [load]);

  if (loading) {
    return (
      <div className="p-6 flex justify-center">
        <div className="animate-spin rounded-full h-7 w-7 border-b-2 border-telemetry-blue" />
      </div>
    );
  }
  if (error) {
    return (
      <div role="alert" className="p-4 rounded-xl bg-telemetry-error/10 border border-telemetry-error/30 text-sm text-telemetry-error">
        {error}
      </div>
    );
  }
  if (!data) return null;

  const isClubOrFamily = data.coverage.kind === 'CLUB' || data.coverage.kind === 'FAMILY' || data.coverage.kind === 'STAFF';

  return (
    <div className="space-y-5">
      <ClubBillingStatusBanner billingState={data.billingState} pastDueSince={data.subscription?.pastDueSince} />
      <AccountFinanceiroSummary data={data} onOpenPlans={onOpenPlans} />

      <SubscriptionCancelSection
        billingStatus={data.subscription?.status ?? null}
        billingTarget={data.billingState.target ?? null}
        billingPlanId={data.subscription?.planLabel ?? null}
        clubOnly={isClubOrFamily}
        onCanceled={() => void load()}
      />

      <section className="space-y-3">
        <h3 className="text-sm font-semibold text-telemetry-text-primary uppercase tracking-wide">
          Histórico de Pagamentos
        </h3>
        <ClubInvoicesTable invoices={data.invoices} />
      </section>
    </div>
  );
}
