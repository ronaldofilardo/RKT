'use client';

import { useState } from 'react';
import { formatBillingType } from '@/components/billing/billing-formatters.logic';
import { ClubInvoiceMobileCards } from './club-invoice-mobile-card';

export interface BillingInvoice {
  id: string;
  dueDate: string;
  value: string;
  status: string;
  billingType?: string | null;
  invoiceUrl: string | null;
  bankSlipUrl: string | null;
  pixCopiaECola: string | null;
  paidAt: string | null;
}

export function formatBillingDate(iso: string | null): string {
  if (!iso) return '-';
  return new Date(iso).toLocaleDateString('pt-BR');
}

function formatCurrency(value: string | number): string {
  return Number(value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function invoiceStatusLabel(status: string): { label: string; className: string } {
  if (status === 'PAID' || status === 'RECEIVED') return { label: 'Pago', className: 'bg-telemetry-volt/20 text-telemetry-volt' };
  if (status === 'PENDING')   return { label: 'Pendente', className: 'bg-telemetry-alert/20 text-telemetry-alert' };
  if (status === 'OVERDUE')   return { label: 'Vencido', className: 'bg-telemetry-error/20 text-telemetry-error' };
  if (status === 'CANCELED')  return { label: 'Cancelado', className: 'bg-telemetry-elevated text-telemetry-text-muted' };
  return { label: status, className: 'bg-telemetry-elevated text-telemetry-text-muted' };
}

/** Tabela de histórico de faturas da sub-aba Financeiro do Gestor. */
export function ClubInvoicesTable({ invoices }: { invoices: BillingInvoice[] }) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const handleCopyPix = (id: string, code: string) => {
    setCopiedId(id);
    void navigator.clipboard?.writeText(code)?.catch(() => {});
    setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
  };

  if (invoices.length === 0) {
    return <p className="text-sm text-telemetry-text-muted">Nenhuma fatura encontrada.</p>;
  }

  return (
    <div className="bg-telemetry-card rounded-xl border border-telemetry-border/20 overflow-hidden">
      <ClubInvoiceMobileCards
        invoices={invoices} copiedId={copiedId} onCopyPix={handleCopyPix}
        formatBillingDate={formatBillingDate} formatCurrency={formatCurrency} invoiceStatusLabel={invoiceStatusLabel}
      />
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full min-w-[500px] text-sm">
          <thead className="bg-telemetry-elevated/30 border-b border-telemetry-border/20 text-telemetry-text-muted">
            <tr>
              <th className="text-left px-4 py-2 font-semibold">Vencimento</th>
              <th className="text-left px-4 py-2 font-semibold">Valor</th>
              <th className="text-left px-4 py-2 font-semibold">Forma</th>
              <th className="text-left px-4 py-2 font-semibold">Status</th>
              <th className="text-left px-4 py-2 font-semibold">Pago em</th>
              <th className="text-right px-4 py-2 font-semibold">Links</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-telemetry-border/10">
            {invoices.map((inv) => {
              const badge = invoiceStatusLabel(inv.status);
              return (
                <tr key={inv.id} className="hover:bg-telemetry-elevated/20">
                  <td className="px-4 py-3 tabular-nums text-telemetry-text-primary">{formatBillingDate(inv.dueDate)}</td>
                  <td className="px-4 py-3 tabular-nums text-telemetry-text-primary">{formatCurrency(inv.value)}</td>
                  <td className="px-4 py-3 text-xs text-telemetry-text-secondary">{formatBillingType(inv.billingType)}</td>
                  <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded text-xs font-semibold ${badge.className}`}>{badge.label}</span></td>
                  <td className="px-4 py-3 tabular-nums text-telemetry-text-muted">{formatBillingDate(inv.paidAt)}</td>
                  <td className="px-4 py-3 text-right space-x-2">
                    {inv.invoiceUrl && <a href={inv.invoiceUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-telemetry-blue hover:underline">Fatura</a>}
                    {inv.bankSlipUrl && <a href={inv.bankSlipUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-telemetry-blue hover:underline">Boleto</a>}
                    {inv.pixCopiaECola && (
                      <button type="button" aria-live="polite" onClick={() => handleCopyPix(inv.id, inv.pixCopiaECola!)} className="text-xs text-telemetry-blue hover:underline active:scale-95 transition-transform">
                        {copiedId === inv.id ? 'Copiado!' : 'PIX'}
                      </button>
                    )}
                    {!inv.invoiceUrl && !inv.bankSlipUrl && !inv.pixCopiaECola && <span className="text-xs text-telemetry-text-muted">—</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
