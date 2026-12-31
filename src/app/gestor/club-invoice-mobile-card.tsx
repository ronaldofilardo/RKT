'use client';

import { formatBillingType } from '@/components/billing/billing-formatters.logic';
import type { BillingInvoice } from './club-invoices-table';

interface ClubInvoiceMobileCardsProps {
  invoices: BillingInvoice[];
  copiedId: string | null;
  onCopyPix: (id: string, code: string) => void;
  formatBillingDate: (iso: string | null) => string;
  formatCurrency: (value: string | number) => string;
  invoiceStatusLabel: (status: string) => { label: string; className: string };
}

export function ClubInvoiceMobileCards({
  invoices,
  copiedId,
  onCopyPix,
  formatBillingDate,
  formatCurrency,
  invoiceStatusLabel,
}: ClubInvoiceMobileCardsProps) {
  return (
    <div className="md:hidden divide-y divide-telemetry-border/15">
      {invoices.map((inv) => {
        const badge = invoiceStatusLabel(inv.status);
        const hasLinks = Boolean(inv.invoiceUrl || inv.bankSlipUrl || inv.pixCopiaECola);
        return (
          <article key={inv.id} className="p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs text-telemetry-text-muted">Vencimento</p>
                <p className="text-sm font-semibold tabular-nums text-telemetry-text-primary">{formatBillingDate(inv.dueDate)}</p>
              </div>
              <span className={`shrink-0 whitespace-nowrap px-2 py-0.5 rounded text-xs font-semibold ${badge.className}`}>
                {badge.label}
              </span>
            </div>

            <dl className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <dt className="text-telemetry-text-muted">Valor</dt>
                <dd className="font-semibold tabular-nums text-telemetry-text-primary mt-0.5">{formatCurrency(inv.value)}</dd>
              </div>
              <div>
                <dt className="text-telemetry-text-muted">Forma</dt>
                <dd className="text-telemetry-text-secondary mt-0.5">{formatBillingType(inv.billingType)}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-telemetry-text-muted">Pago em</dt>
                <dd className="tabular-nums text-telemetry-text-primary mt-0.5">{formatBillingDate(inv.paidAt)}</dd>
              </div>
            </dl>

            {hasLinks && (
              <div className="flex flex-wrap gap-2 pt-1">
                {inv.invoiceUrl && (
                  <a href={inv.invoiceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center min-h-[44px] px-3.5 py-2 rounded-lg border border-telemetry-border/25 bg-telemetry-elevated text-xs font-semibold text-telemetry-blue hover:opacity-90 whitespace-nowrap">
                    Fatura
                  </a>
                )}
                {inv.bankSlipUrl && (
                  <a href={inv.bankSlipUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center min-h-[44px] px-3.5 py-2 rounded-lg border border-telemetry-border/25 bg-telemetry-elevated text-xs font-semibold text-telemetry-blue hover:opacity-90 whitespace-nowrap">
                    Boleto
                  </a>
                )}
                {inv.pixCopiaECola && (
                  <button type="button" aria-live="polite" onClick={() => onCopyPix(inv.id, inv.pixCopiaECola!)} className="inline-flex items-center justify-center min-h-[44px] px-3.5 py-2 rounded-lg bg-telemetry-blue/15 border border-telemetry-blue/35 text-xs font-semibold text-telemetry-blue-light hover:bg-telemetry-blue/25 whitespace-nowrap">
                    {copiedId === inv.id ? 'Copiado!' : 'Copiar PIX'}
                  </button>
                )}
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}
