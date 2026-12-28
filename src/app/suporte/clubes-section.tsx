'use client';

import type { TrainingCenter, CtStatusFilter } from './types';
import { ClubesSectionRow } from './clubes-section-row';

interface ClubesSectionProps {
  clubs: TrainingCenter[];
  filter: CtStatusFilter;
  onFilterChange: (filter: CtStatusFilter) => void;
  onSuspend: (ctId: string) => void;
  onReactivate: (ctId: string) => void;
  onEditClub: (ct: TrainingCenter) => void;
  onConfirmClosure: (ct: TrainingCenter) => void;
  onRejectClosure: (ct: TrainingCenter) => void;
}

export function ClubesSection({
  clubs, filter, onFilterChange, onSuspend, onReactivate, onEditClub, onConfirmClosure, onRejectClosure,
}: ClubesSectionProps) {
  const filtered = clubs.filter((c) => {
    if (filter === 'ALL') return true;
    if (filter === 'PENDING_CLOSURE') return c.closureStatus === 'PENDING';
    return c.status === filter;
  });

  const statuses: Array<{ key: CtStatusFilter; label: string }> = [
    { key: 'ACTIVE', label: 'Ativos' },
    { key: 'SUSPENDED', label: 'Bloqueados' },
    { key: 'PENDING_CLOSURE', label: `Encerrando (${clubs.filter((c) => c.closureStatus === 'PENDING').length})` },
    { key: 'ALL', label: 'Todos' },
  ];

  return (
    <div className="p-0 sm:p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-lg font-semibold text-telemetry-text-primary">Gestão de Academias</h2>
          <p className="text-xs text-telemetry-text-muted">Bloqueio, reativação e edição cadastral de clubes</p>
        </div>
      </div>
      <div className="flex gap-2">
        {statuses.map((s) => (
          <button
            key={s.key}
            onClick={() => onFilterChange(s.key)}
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
      <div className="bg-telemetry-card rounded-xl shadow border border-telemetry-border/20 overflow-x-auto">
        <table className="w-full min-w-[640px] text-left border-collapse">
          <thead>
            <tr className="border-b border-telemetry-border/40">
              <th className="px-3 pb-4 pt-4 text-sm font-medium text-telemetry-text-primary">Academia</th>
              <th className="px-3 pb-4 pt-4 text-sm font-medium text-telemetry-text-primary">CNPJ</th>
              <th className="px-3 pb-4 pt-4 text-sm font-medium text-telemetry-text-primary">Razão Social</th>
              <th className="px-3 pb-4 pt-4 text-sm font-medium text-telemetry-text-primary">Status</th>
              <th className="px-3 pb-4 pt-4 text-right text-sm font-medium text-telemetry-text-primary">Ações</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((ct) => (
              <ClubesSectionRow
                key={ct.id}
                club={ct}
                onSuspend={onSuspend}
                onReactivate={onReactivate}
                onEditClub={onEditClub}
                onConfirmClosure={onConfirmClosure}
                onRejectClosure={onRejectClosure}
              />
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={5} className="px-3 py-8 text-center text-telemetry-text-muted text-sm">Nenhum clube encontrado nesta categoria.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
