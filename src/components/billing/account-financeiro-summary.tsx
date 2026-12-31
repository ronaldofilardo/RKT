'use client';

import type { MyBillingPayload } from '@/app/api/billing/me/my-billing.types';
import { formatBillingDate } from '@/app/gestor/club-invoices-table';
import {
  formatBillingType,
  formatBrl,
  formatFeeDiscountSummary,
  formatPlanName,
} from './billing-formatters.logic';

interface AccountFinanceiroSummaryProps {
  data: MyBillingPayload;
  onOpenPlans?: () => void;
}

export function AccountFinanceiroSummary({ data, onOpenPlans }: AccountFinanceiroSummaryProps) {
  const { billingState, coverage, subscription } = data;
  const discountSummary = formatFeeDiscountSummary(billingState.activeFeeDiscount);
  const canShowUpgrade = Boolean(
    onOpenPlans &&
    coverage.kind !== 'CLUB' &&
    coverage.kind !== 'FAMILY' &&
    coverage.kind !== 'STAFF' &&
    billingState.status !== 'ACTIVE',
  );

  return (
    <section className="bg-telemetry-card rounded-xl border border-telemetry-border/20 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-telemetry-text-primary">
          Plano Atual e Pagamento
        </h3>
        {canShowUpgrade && (
          <button
            type="button"
            onClick={onOpenPlans}
            className="min-h-[44px] sm:min-h-[36px] px-4 py-2 rounded-lg bg-telemetry-blue hover:bg-telemetry-blue/90 text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            Ver Planos
          </button>
        )}
      </div>

      {coverage.kind !== 'PERSONAL' && (
        <div className="rounded-lg border border-telemetry-blue/30 bg-telemetry-blue/10 px-3.5 py-2.5 text-xs text-telemetry-blue-light">
          {coverage.label}
        </div>
      )}

      {subscription ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          <div>
            <p className="text-xs text-telemetry-text-muted">Plano</p>
            <p className="text-sm font-semibold text-telemetry-text-primary">{subscription.planLabel}</p>
          </div>
          <div>
            <p className="text-xs text-telemetry-text-muted">Ciclo</p>
            <p className="text-sm font-semibold text-telemetry-text-primary">
              {subscription.cycle === 'YEARLY' ? 'Anual' : 'Mensal'}
            </p>
          </div>
          <div>
            <p className="text-xs text-telemetry-text-muted">Forma de pagamento</p>
            <p className="text-sm font-semibold text-telemetry-text-primary">
              {formatBillingType(subscription.paymentMethod)}
            </p>
          </div>
          <div>
            <p className="text-xs text-telemetry-text-muted">Valor</p>
            <p className="text-sm font-semibold text-telemetry-text-primary">{formatBrl(subscription.effectiveValue)}</p>
          </div>
          <div>
            <p className="text-xs text-telemetry-text-muted">Próximo vencimento</p>
            <p className="text-sm font-semibold text-telemetry-text-primary">{formatBillingDate(subscription.currentPeriodEnd)}</p>
          </div>
          <div>
            <p className="text-xs text-telemetry-text-muted">Situação</p>
            <p className="text-sm font-semibold text-telemetry-text-primary">{billingState.message}</p>
          </div>
        </div>
      ) : (
        <div className="space-y-1 text-sm">
          <p className="font-semibold text-telemetry-text-primary">
            {billingState.planId ? formatPlanName(billingState.planId) : 'Sem assinatura paga ativa'}
          </p>
          <p className="text-xs text-telemetry-text-muted">{billingState.message}</p>
        </div>
      )}

      {discountSummary && (
        <p className="text-xs text-telemetry-blue-light bg-telemetry-blue/10 border border-telemetry-blue/25 rounded-lg px-3 py-2">
          Benefício ativo: <strong>{discountSummary}</strong>
        </p>
      )}
    </section>
  );
}
