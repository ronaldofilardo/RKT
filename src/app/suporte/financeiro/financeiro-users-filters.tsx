'use client';

import React from 'react';
import {
  FILTER_OPTIONS,
  type FinancialUserFilterStatus,
  type FinancialUserProfileFilter,
} from './financeiro-users-filters.logic';

export {
  matchesFinancialUserFilter,
  type FinancialUserFilterStatus,
  type FinancialUserProfileFilter,
} from './financeiro-users-filters.logic';

interface FinanceiroUsersFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  statusFilter: FinancialUserFilterStatus;
  onStatusFilterChange: (status: FinancialUserFilterStatus) => void;
  profileFilter?: FinancialUserProfileFilter;
  onProfileFilterChange?: (profile: FinancialUserProfileFilter) => void;
}

export function FinanceiroUsersFilters({
  search, onSearchChange, statusFilter, onStatusFilterChange,
  profileFilter = 'TODOS', onProfileFilterChange,
}: FinanceiroUsersFiltersProps) {
  return (
    <div className="flex flex-col gap-3 bg-telemetry-card p-3 rounded-xl border border-telemetry-border/20">
      <div className="flex flex-col sm:flex-row gap-2 justify-between items-center">
        <input
          type="text" value={search} onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Buscar por nome, e-mail ou CPF..."
          className="w-full sm:w-80 bg-telemetry-elevated border border-telemetry-border/20 rounded-lg px-3 py-1.5 text-xs text-telemetry-text-primary placeholder-telemetry-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue focus-visible:border-telemetry-blue"
        />
        {onProfileFilterChange && (
          <select
            aria-label="Filtrar por perfil" value={profileFilter}
            onChange={(e) => onProfileFilterChange(e.target.value as FinancialUserProfileFilter)}
            className="w-full sm:w-52 bg-telemetry-elevated border border-telemetry-border/20 rounded-lg px-2.5 py-1.5 text-xs text-telemetry-text-primary"
          >
            <option value="TODOS">Todos os perfis</option>
            <option value="GESTOR">Academias (Gestores)</option>
            <option value="TREINADOR">Treinadores</option>
            <option value="ATLETA">Atletas</option>
            <option value="RESPONSAVEL">Responsáveis</option>
            <option value="ANOTADOR">Anotadores</option>
          </select>
        )}
      </div>
      <div className="flex gap-2 overflow-x-auto">
        {FILTER_OPTIONS.map((opt) => (
          <button
            key={opt.key} type="button" onClick={() => onStatusFilterChange(opt.key)}
            className={`px-2.5 py-1 text-xs rounded-md font-medium transition-colors whitespace-nowrap ${
              statusFilter === opt.key ? 'bg-telemetry-blue text-white' : 'bg-telemetry-elevated text-telemetry-text-muted hover:text-telemetry-text-primary'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
