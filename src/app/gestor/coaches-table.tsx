'use client';

import { useMemo } from 'react';
import { useIsMobile } from '@/hooks/use-is-mobile';
import { TabErrorBanner } from '@/components/ui/tab-error-banner';
import { StatusFilterTabs, type ClubStatusFilter } from './status-filter-tabs';
import type { CoachItem } from './types';
import { CoachRow } from './coach-row';
import { CoachMobileCard } from './coach-mobile-card';
import { CoachesTableModals } from './coaches-table-modals';
import { useCoachesTableHandlers } from './use-coaches-table';

interface CoachesTableProps {
  coaches: CoachItem[]; loading?: boolean; error?: string | null; onRetry?: () => void;
  statusFilter?: ClubStatusFilter; onStatusFilterChange?: (next: ClubStatusFilter) => void;
  selectedIds: string[]; isReadOnly?: boolean;
  onSelectChange: (id: string, checked: boolean) => void; onSelectAll: (checked: boolean) => void;
  onCreateCoach: () => void; onRefresh?: () => void;
}

export function CoachesTable({
  coaches, loading = false, error = null, onRetry, statusFilter = 'ACTIVE', onStatusFilterChange,
  selectedIds, isReadOnly = false, onSelectChange, onSelectAll, onCreateCoach, onRefresh,
}: CoachesTableProps) {
  const isMobile = useIsMobile();
  const {
    editing, setEditing, linkData, setLinkData, coachToDelete, setCoachToDelete,
    deleting, togglingId, confirmDelete, handleGenerateLink, handleSave,
    handleToggleCanInsertAthletes, handleToggleActive, handleDelete,
  } = useCoachesTableHandlers({ onRefresh });

  const allSelected = useMemo(
    () => coaches.length > 0 && coaches.every((c) => selectedIds.includes(c.user.id)),
    [coaches, selectedIds],
  );

  return (
    <div className="p-0 sm:p-6 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-lg font-semibold text-telemetry-text-primary">Treinadores do Clube</h2>
          {onStatusFilterChange && <StatusFilterTabs value={statusFilter} onChange={onStatusFilterChange} />}
        </div>
        <button
          type="button" onClick={onCreateCoach} disabled={isReadOnly} title={isReadOnly ? 'Clube em modo consulta' : undefined}
          className="bg-telemetry-blue text-white font-semibold py-2 px-4 rounded-lg hover:bg-telemetry-blue/90 disabled:opacity-40 disabled:cursor-not-allowed text-sm self-start sm:self-auto"
        >
          Novo Treinador
        </button>
      </div>
      {error && coaches.length === 0 ? (
        <TabErrorBanner message={error} onRetry={onRetry} />
      ) : loading && coaches.length === 0 ? (
        <div className="bg-telemetry-card rounded-xl shadow border border-telemetry-border/20 p-8 text-center"><p className="text-telemetry-text-muted text-sm">Carregando treinadores do clube...</p></div>
      ) : coaches.length === 0 ? (
        <div className="bg-telemetry-card rounded-xl shadow border border-telemetry-border/20 p-8 text-center"><p className="text-telemetry-text-muted text-sm">Nenhum treinador cadastrado no clube.</p></div>
      ) : isMobile ? (
        <div className="space-y-3">
          {coaches.map((c) => <CoachMobileCard key={c.user.id} coach={c} selected={selectedIds.includes(c.user.id)} toggling={togglingId === c.user.id} onSelect={(chk) => onSelectChange(c.user.id, chk)} onEdit={() => setEditing(c)} onGenerateLink={() => handleGenerateLink(c)} onToggleCanInsertAthletes={(chk) => handleToggleCanInsertAthletes(c, chk)} onToggleActive={() => { void handleToggleActive(c); }} onDelete={() => handleDelete(c)} />)}
        </div>
      ) : (
        <div className="bg-telemetry-card rounded-xl shadow border border-telemetry-border/20 overflow-x-auto">
          <table className="w-full min-w-[760px] text-left border-collapse">
            <thead>
              <tr className="border-b border-telemetry-border/40 text-xs font-semibold uppercase tracking-wider text-telemetry-text-muted">
                <th className="px-3 pb-3 pt-3 w-10"><input id="treinadores-select-all" type="checkbox" aria-label="Selecionar todos" checked={allSelected} onChange={(e) => onSelectAll(e.target.checked)} className="w-4 h-4 text-telemetry-blue border-telemetry-border/30 rounded" /></th>
                <th className="px-3 pb-3 pt-3">Nome</th><th className="px-3 pb-3 pt-3">CPF</th><th className="px-3 pb-3 pt-3">E-mail</th>
                <th className="px-3 pb-3 pt-3">Ingresso</th><th className="px-3 pb-3 pt-3">Status</th>
                <th className="px-3 pb-3 pt-3 text-center">Inserir Atletas</th><th className="px-3 pb-3 pt-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-telemetry-border/20">
              {coaches.map((c) => (
                <CoachRow key={c.user.id} coach={c} selected={selectedIds.includes(c.user.id)} toggling={togglingId === c.user.id} onSelect={(chk) => onSelectChange(c.user.id, chk)} onEdit={() => setEditing(c)} onGenerateLink={() => handleGenerateLink(c)} onToggleCanInsertAthletes={(chk) => handleToggleCanInsertAthletes(c, chk)} onToggleActive={() => { void handleToggleActive(c); }} onDelete={() => handleDelete(c)} />
              ))}
            </tbody>
          </table>
        </div>
      )}
      <CoachesTableModals
        editing={editing} onCloseEdit={() => setEditing(null)} onSaveEdit={handleSave}
        linkData={linkData} onCloseLink={() => setLinkData((prev) => ({ ...prev, open: false }))}
        coachToDelete={coachToDelete} deleting={deleting} onConfirmDelete={confirmDelete} onCancelDelete={() => setCoachToDelete(null)}
      />
    </div>
  );
}
