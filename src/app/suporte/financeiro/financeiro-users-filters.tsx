'use client';

import React from 'react';
import type { FinancialUserItem } from './financeiro-types';

export type FinancialUserFilterStatus =
  | 'TODOS'
  | 'ACTIVE'
  | 'FREE_TRIAL'
  | 'EXEMPT'
  | 'EXPIRED'
  | 'PAST_DUE'
  | 'CLOSED';

const FILTER_OPTIONS: Array<{ key: FinancialUserFilterStatus; label: string }> = [
  { key: 'TODOS', label: 'Todos' },
  { key: 'ACTIVE', label: 'Ativos' },
  { key: 'FREE_TRIAL', label: 'Degustação' },
  { key: 'EXEMPT', label: 'Isentos' },
  { key: 'EXPIRED', label: 'Restritos' },
  { key: 'PAST_DUE', label: 'Em Atraso' },
  { key: 'CLOSED', label: 'Encerradas' },
];

const STATUS_GROUPS: Record<Exclude<FinancialUserFilterStatus, 'TODOS'>, string[]> = {
  ACTIVE: ['ACTIVE'],
  FREE_TRIAL: ['FREE_TRIAL', 'LAST_FREE', 'TRIAL'],
  EXEMPT: ['EXEMPT'],
  EXPIRED: ['EXPIRED'],
  PAST_DUE: ['PAST_DUE'],
  CLOSED: ['CLOSED', 'CANCELED', 'INACTIVE'],
};

export function matchesFinancialUserFilter(
  user: FinancialUserItem,
  search: string,
  statusFilter: FinancialUserFilterStatus,
): boolean {
  const term = search.trim().toLowerCase();
  const matchSearch =
    term === '' ||
    user.name.toLowerCase().includes(term) ||
    user.email.toLowerCase().includes(term) ||
    Boolean(user.cpf && user.cpf.includes(term)) ||
    (user.profiles ?? []).some((p) => p.toLowerCase().includes(term));

  if (!matchSearch) return false;
  if (statusFilter === 'TODOS') return true;
  return STATUS_GROUPS[statusFilter].includes(user.status);
}

interface FinanceiroUsersFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  statusFilter: FinancialUserFilterStatus;
  onStatusFilterChange: (status: FinancialUserFilterStatus) => void;
}

export function FinanceiroUsersFilters({
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
}: FinanceiroUsersFiltersProps) {
  return (
    <div className="flex flex-col sm:flex-row gap-3 justify-between items-center bg-telemetry-card p-3 rounded-xl border border-telemetry-border/20">
      <input
        type="text"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder="Buscar por nome, e-mail ou CPF..."
        className="w-full sm:w-80 bg-telemetry-elevated border border-telemetry-border/20 rounded-lg px-3 py-1.5 text-xs text-telemetry-text-primary placeholder-telemetry-text-muted focus:outline-none focus:border-telemetry-blue"
      />
      <div className="flex gap-2 overflow-x-auto w-full sm:w-auto">
        {FILTER_OPTIONS.map((opt) => (
          <button
            key={opt.key}
            type="button"
            onClick={() => onStatusFilterChange(opt.key)}
            className={`px-2.5 py-1 text-xs rounded-md font-medium transition-colors whitespace-nowrap ${
              statusFilter === opt.key
                ? 'bg-telemetry-blue text-white'
                : 'bg-telemetry-elevated text-telemetry-text-muted hover:text-telemetry-text-primary'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
