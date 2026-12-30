'use client';

import { EXEMPTION_REASON_LABELS } from '@/core/billing/exemption-policy.types';

export interface FinanceiroExemptionsFilterState {
  q: string;
  status: string;
  layer: string;
  reasonCode: string;
  from: string;
  to: string;
}

interface FinanceiroExemptionsFiltersProps {
  filters: FinanceiroExemptionsFilterState;
  onChange: (patch: Partial<FinanceiroExemptionsFilterState>) => void;
  onReset: () => void;
}

const STATUS_OPTIONS = [
  { value: 'ALL', label: 'Todos os status' },
  { value: 'ACTIVE', label: 'Ativas' },
  { value: 'ENDING_CYCLE', label: 'Encerra no ciclo' },
  { value: 'EXPIRED_OR_EXHAUSTED', label: 'Vencidas / Exauridas' },
  { value: 'REVOKED', label: 'Revogadas' },
  { value: 'SUPERSEDED', label: 'Substituídas' },
];

export function FinanceiroExemptionsFilters({ filters, onChange, onReset }: FinanceiroExemptionsFiltersProps) {
  const inputCls = 'px-3 py-1.5 rounded-lg bg-telemetry-card border border-telemetry-border/25 text-xs text-telemetry-text-primary';

  return (
    <div className="flex flex-wrap items-center gap-2">
      <input
        type="search"
        value={filters.q}
        onChange={(e) => onChange({ q: e.target.value })}
        placeholder="Buscar beneficiário, e-mail, academia ou nota..."
        className={`${inputCls} min-w-[220px] flex-1 placeholder:text-telemetry-text-muted`}
      />
      <select aria-label="Filtrar por status" value={filters.status} onChange={(e) => onChange({ status: e.target.value })} className={inputCls}>
        {STATUS_OPTIONS.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
      </select>
      <select aria-label="Filtrar por camada" value={filters.layer} onChange={(e) => onChange({ layer: e.target.value })} className={inputCls}>
        <option value="ALL">Todas as camadas</option>
        <option value="ACCESS_GRANT">Camada 1 — Acesso</option>
        <option value="FEE_DISCOUNT">Camada 2 — Desconto</option>
      </select>
      <select aria-label="Filtrar por motivo" value={filters.reasonCode} onChange={(e) => onChange({ reasonCode: e.target.value })} className={inputCls}>
        <option value="ALL">Todos os motivos</option>
        {Object.entries(EXEMPTION_REASON_LABELS).map(([code, label]) => (
          <option key={code} value={code}>{label}</option>
        ))}
      </select>
      <input type="date" aria-label="Data inicial" value={filters.from} onChange={(e) => onChange({ from: e.target.value })} className={inputCls} />
      <input type="date" aria-label="Data final" value={filters.to} onChange={(e) => onChange({ to: e.target.value })} className={inputCls} />
      <button type="button" onClick={onReset} className="px-2.5 py-1.5 text-xs text-telemetry-text-muted hover:text-telemetry-text-primary">
        Limpar
      </button>
    </div>
  );
}
