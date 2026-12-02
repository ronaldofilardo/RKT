'use client';

import { useEffect, useState } from 'react';
import { ClubAutorizacoesTable, type AutorizacaoItem } from './club-autorizacoes-table';

type ConsentFilter = 'ALL' | 'COMPLETE' | 'PARTIAL';

const FILTER_OPTIONS: Array<{ key: ConsentFilter; label: string }> = [
  { key: 'ALL',      label: 'Todas' },
  { key: 'COMPLETE', label: 'Completas' },
  { key: 'PARTIAL',  label: 'Parciais' },
];

function isComplete(consents: AutorizacaoItem['consents']): boolean {
  return consents.DATA && consents.BROADCAST && consents.STATS;
}

/** Sub-aba Autorizações — aceites de responsáveis para atletas menores vinculados ao CT. */
export function ClubAutorizacoes() {
  const [items, setItems] = useState<AutorizacaoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<ConsentFilter>('ALL');

  useEffect(() => {
    fetch('/api/gestor/autorizacoes')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('Falha ao carregar autorizações'))))
      .then((d) => setItems(d.items ?? []))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-6"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-telemetry-blue" /></div>;
  if (error)   return <div className="p-4 bg-telemetry-error/10 border border-telemetry-error/20 text-telemetry-error rounded-lg text-sm">{error}</div>;

  const filtered = items.filter((item) => {
    if (filter === 'COMPLETE') return isComplete(item.consents);
    if (filter === 'PARTIAL')  return !isComplete(item.consents);
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-telemetry-text-primary">Autorizações de Responsáveis</h3>
          <p className="text-xs text-telemetry-text-muted mt-0.5">
            Aceites registrados para atletas menores vinculados a este clube.
          </p>
        </div>
        <div className="flex gap-2">
          {FILTER_OPTIONS.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-colors ${
                filter === f.key
                  ? 'border-telemetry-blue text-telemetry-blue bg-telemetry-blue/10 font-semibold'
                  : 'border-telemetry-border text-telemetry-text-muted hover:bg-telemetry-elevated'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <ClubAutorizacoesTable items={filtered} />
    </div>
  );
}
