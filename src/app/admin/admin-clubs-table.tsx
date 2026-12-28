'use client';

import { useState } from 'react';
import type { AdminClub } from '@/services/adminClient';
import { AdminClubRow } from './admin-club-row';
import { AdminClubsSummary } from './admin-clubs-summary';
import { applyClubFilter, CLUB_STATUS_FILTERS, type ActiveClubFilter, type ClubBillingFilter } from './admin-clubs-filters';

export type { ClubBillingFilter };

interface AdminClubsTableProps {
  clubs: AdminClub[];
  loading: boolean;
  error: string | null;
  togglingClubId: string | null;
  onToggleBillingExempt: (club: AdminClub) => void;
}

/** Lista todos os clubes e academias com status, situação financeira e controle de isenção. */
export function AdminClubsTable({
  clubs, loading, error, togglingClubId, onToggleBillingExempt,
}: AdminClubsTableProps) {
  const [filter, setFilter] = useState<ActiveClubFilter>('ALL');
  const filtered = applyClubFilter(clubs, filter);

  const handleBillingFilterChange = (f: ClubBillingFilter) => {
    setFilter((prev) => (prev === f ? 'ALL' : f));
  };

  return (
    <div className="space-y-4 text-telemetry-text-primary">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-telemetry-text-primary">Clubes e Academias</h2>
          <p className="text-sm text-telemetry-text-muted">Listagem geral com status operacional e situação financeira.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {CLUB_STATUS_FILTERS.map((s) => (
            <button
              key={s.key}
              type="button"
              onClick={() => setFilter(s.key)}
              className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-colors ${
                filter === s.key
                  ? 'border-telemetry-blue text-telemetry-blue bg-telemetry-blue/10 font-semibold'
                  : 'border-telemetry-border/20 text-telemetry-text-muted hover:bg-telemetry-elevated hover:text-telemetry-text-primary'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {!loading && clubs.length > 0 && (
        <AdminClubsSummary clubs={clubs} activeFilter={filter} onFilterChange={handleBillingFilterChange} />
      )}

      {error && (
        <div className="p-3 bg-telemetry-error/10 border border-telemetry-error/30 text-telemetry-error rounded-lg text-sm">{error}</div>
      )}

      <div className="bg-telemetry-card rounded-lg shadow-sm border border-telemetry-border/20 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-sm text-telemetry-text-primary">
            <thead className="bg-telemetry-elevated/30 text-telemetry-text-muted border-b border-telemetry-border/20">
              <tr>
                <th className="text-left px-4 sm:px-6 py-3 font-semibold text-telemetry-text-primary">Clube / Academia</th>
                <th className="text-left px-4 sm:px-6 py-3 font-semibold text-telemetry-text-primary">CNPJ</th>
                <th className="text-left px-4 sm:px-6 py-3 font-semibold text-telemetry-text-primary">Razão Social</th>
                <th className="text-left px-4 sm:px-6 py-3 font-semibold text-telemetry-text-primary">Contato</th>
                <th className="text-left px-4 sm:px-6 py-3 font-semibold text-telemetry-text-primary">Status</th>
                <th className="text-left px-4 sm:px-6 py-3 font-semibold text-telemetry-text-primary">Situação</th>
                <th className="text-left px-4 sm:px-6 py-3 font-semibold text-telemetry-text-primary">Cobrança</th>
                <th className="text-right px-4 sm:px-6 py-3 font-semibold text-telemetry-text-primary">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-telemetry-border/10">
              {loading && (
                <tr><td colSpan={8} className="px-4 sm:px-6 py-8 text-center text-telemetry-text-muted">Carregando clubes e academias...</td></tr>
              )}
              {!loading && filtered.map((ct) => (
                <AdminClubRow key={ct.id} club={ct} toggling={togglingClubId === ct.id} onToggleBillingExempt={onToggleBillingExempt} />
              ))}
              {!loading && filtered.length === 0 && (
                <tr><td colSpan={8} className="px-4 sm:px-6 py-8 text-center text-telemetry-text-muted">Nenhum clube ou academia encontrado.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
