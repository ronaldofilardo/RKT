'use client';

import React, { useEffect, useState } from 'react';
import type { FinancialOverviewData } from './financeiro-types';
import { fetchFinancialOverview } from './financeiro.api';

interface FinanceiroOverviewSubtabProps {
  onOpenExemptions?: (statusFilter?: string) => void;
}

export function FinanceiroOverviewSubtab({ onOpenExemptions }: FinanceiroOverviewSubtabProps = {}) {
  const [data, setData] = useState<FinancialOverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void fetchFinancialOverview()
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  const cards = [
    { label: 'Em Degustação / Trial', value: data?.inTrial ?? '—', color: 'text-telemetry-blue' },
    { label: 'Assinaturas Ativas', value: data?.active ?? '—', color: 'text-telemetry-volt' },
    { label: 'Em Atraso / Carência', value: data?.pastDue ?? '—', color: 'text-telemetry-alert' },
    { label: 'Suspensas / Canceladas', value: data?.suspended ?? '—', color: 'text-telemetry-error' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="bg-telemetry-card border border-telemetry-border/20 rounded-xl p-4 flex flex-col gap-1">
            <span className="text-xs text-telemetry-text-muted">{c.label}</span>
            <span className={`text-2xl font-bold ${c.color}`}>{loading ? '...' : c.value}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-telemetry-card border border-telemetry-border/20 rounded-xl p-5 flex flex-col gap-2">
          <span className="text-xs font-semibold text-telemetry-text-muted uppercase tracking-wider">MRR Estimado (Recorrente)</span>
          <span className="text-3xl font-extrabold text-telemetry-text-primary">
            {loading ? '...' : `R$ ${(data?.estimatedMrr ?? 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
          </span>
          <p className="text-xs text-telemetry-text-muted">Projeção mensal de assinaturas ativas na plataforma.</p>
        </div>

        <div className="bg-telemetry-card border border-telemetry-border/20 rounded-xl p-5 flex flex-col gap-2">
          <span className="text-xs font-semibold text-telemetry-text-muted uppercase tracking-wider">Receita Total Confirmada</span>
          <span className="text-3xl font-extrabold text-telemetry-volt">
            {loading ? '...' : `R$ ${(data?.totalPaidRevenue ?? 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
          </span>
          <p className="text-xs text-telemetry-text-muted">Total liquidado via Pix, boleto e cartão.</p>
        </div>
      </div>

      {data?.exemptions && (
        <div className="bg-telemetry-card border border-telemetry-border/20 rounded-xl p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-telemetry-text-muted uppercase tracking-wider">Governança de Isenções</span>
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-xs text-telemetry-text-muted">
                Acesso gratuito: <strong className="text-telemetry-volt">{data.exemptions.accessGrantCount}</strong> · Desconto mensalidade: <strong className="text-telemetry-blue">{data.exemptions.feeDiscountCount}</strong>
              </span>
              {onOpenExemptions && (
                <button type="button" onClick={() => onOpenExemptions()} className="text-xs font-semibold text-telemetry-blue hover:underline">
                  Ver histórico
                </button>
              )}
            </div>
          </div>
          {(data.exemptions.expiredCount ?? 0) > 0 && (
            <div role="status" className="p-3 rounded-lg bg-telemetry-error/10 border border-telemetry-error/30 text-xs text-telemetry-error flex items-center justify-between gap-2 flex-wrap">
              <span><strong>{data.exemptions.expiredCount}</strong> isenção(ões) vencida(s) — acesse <strong>Isenções</strong> ou <strong>Assinaturas &amp; Usuários</strong> para revisar.</span>
              {onOpenExemptions && (
                <button type="button" onClick={() => onOpenExemptions('EXPIRED_OR_EXHAUSTED')} className="font-semibold underline whitespace-nowrap">
                  Ver vencidas
                </button>
              )}
            </div>
          )}
          {data.exemptions.longRunningRenewingCount > 0 && (
            <div role="status" className="p-3 rounded-lg bg-telemetry-alert/10 border border-telemetry-alert/30 text-xs text-telemetry-alert">
              Atenção: <strong>{data.exemptions.longRunningRenewingCount}</strong> isenção(ões) por prazo renovável sem teto ativa(s) há mais de 90 dias.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
