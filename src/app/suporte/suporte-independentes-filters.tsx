'use client';

import type { AvulsosFilter } from './avulsos-logic';

const FILTERS: ReadonlyArray<{ key: AvulsosFilter; label: string; description: string }> = [
  {
    key: 'ATLETAS_INDEPENDENTES',
    label: 'Atletas Independentes',
    description: 'Atletas com conta própria e sem vínculo ativo com Academia.',
  },
  {
    key: 'RESPONSAVEIS',
    label: 'Responsáveis',
    description: 'Responsáveis legais com tutela ativa na plataforma.',
  },
  {
    key: 'TREINADORES',
    label: 'Treinadores Particulares',
    description: 'Treinadores sem vínculo ativo com Academia.',
  },
];

interface SuporteIndependentesFiltersProps {
  filter: AvulsosFilter;
  counts: Record<AvulsosFilter, number>;
  onSelect: (next: AvulsosFilter) => void;
}

export function SuporteIndependentesFilters({
  filter,
  counts,
  onSelect,
}: SuporteIndependentesFiltersProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4" role="group" aria-label="Filtrar contas PF">
      {FILTERS.map((f) => {
        const active = filter === f.key;
        return (
          <button
            key={f.key}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(f.key)}
            className={`text-left rounded-xl shadow border p-4 bg-telemetry-card transition-colors ${
              active ? 'border-telemetry-blue' : 'border-telemetry-border/20 hover:bg-telemetry-elevated/40'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-telemetry-text-primary">{f.label}</h3>
              <span
                className={`px-2 py-0.5 rounded text-xs font-semibold ${
                  active ? 'bg-telemetry-blue/20 text-telemetry-blue' : 'bg-telemetry-volt/20 text-telemetry-volt'
                }`}
              >
                {counts[f.key]}
              </span>
            </div>
            <p className="text-xs text-telemetry-text-muted mt-2">{f.description}</p>
          </button>
        );
      })}
    </div>
  );
}
