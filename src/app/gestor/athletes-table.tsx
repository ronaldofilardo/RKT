'use client';

import { useMemo, useState } from 'react';
import type { AthleteItem } from './types';
import type { AthleteTableRowData } from '@/components/athlete/athlete-table.types';
import { AthleteTable } from '@/components/athlete/athlete-table';
import { TabErrorBanner } from '@/components/ui/tab-error-banner';
import { StatusFilterTabs, type ClubStatusFilter } from './status-filter-tabs';
import { AffiliatesFilterBar } from './affiliates-filter-bar';
import { LoadMoreButton } from './load-more-button';
import { EndedAthletesList } from './ended-athletes-list';
import { AthletesTableModals } from './athletes-table-modals';
import { toAthleteTableRow } from './athlete-row-data';
import { buildAthleteRowActions } from './athlete-row-actions.logic';
import { useAthletesFilter } from './use-athletes-filter';
import { useAthletesTableHandlers } from './use-athletes-table';

interface AthletesTableProps {
  athletes: AthleteItem[]; loading?: boolean; error?: string | null; onRetry?: () => void;
  statusFilter?: ClubStatusFilter; onStatusFilterChange?: (next: ClubStatusFilter) => void;
  selectedIds: string[]; isReadOnly?: boolean;
  onSelectChange: (id: string, checked: boolean) => void;
  onSelectAll: (checked: boolean, visibleIds?: string[]) => void;
  onCreateAthlete: () => void; onRefresh?: () => void;
  hasMore?: boolean; loadingMore?: boolean; onLoadMore?: () => void;
}

export function AthletesTable({
  athletes, loading = false, error = null, onRetry, statusFilter = 'ACTIVE', onStatusFilterChange,
  selectedIds, isReadOnly = false, onSelectChange, onSelectAll, onCreateAthlete, onRefresh,
  hasMore, loadingMore, onLoadMore,
}: AthletesTableProps) {
  const [viewing, setViewing] = useState<AthleteItem | null>(null);
  const {
    editing, setEditing, athleteToDelete, setAthleteToDelete, deleting, togglingId,
    linkData, setLinkData, handleGenerateLink, handleSave, handleToggleActive, handleDelete,
  } = useAthletesTableHandlers({ onRefresh });
  const { filters, states, rankingOrgs, filteredAthletes, onFilterChange, onReset } = useAthletesFilter(athletes, statusFilter);
  const rows = useMemo(() => filteredAthletes.map(toAthleteTableRow), [filteredAthletes]);
  const visibleIds = useMemo(() => filteredAthletes.map((a) => a.player.id), [filteredAthletes]);
  const itemById = useMemo(() => new Map(filteredAthletes.map((a) => [a.player.id, a])), [filteredAthletes]);
  const actions = (row: AthleteTableRowData) => buildAthleteRowActions({
    row, item: itemById.get(row.id), togglingId, onView: setViewing, onEdit: setEditing,
    onDelete: setAthleteToDelete, onToggleActive: handleToggleActive, onGenerateLink: handleGenerateLink,
  });

  return (
    <div className="p-0 sm:p-6 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-lg font-semibold text-telemetry-text-primary">Atletas do Clube</h2>
          {onStatusFilterChange && <StatusFilterTabs value={statusFilter} onChange={onStatusFilterChange} includeEnded />}
        </div>
        <button
          type="button" onClick={onCreateAthlete} disabled={isReadOnly} title={isReadOnly ? 'Clube em modo consulta' : undefined}
          className="bg-telemetry-volt text-telemetry-base font-bold py-2 px-4 rounded-lg hover:bg-telemetry-volt/90 disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 transition-colors text-sm self-start sm:self-auto"
        >
          Novo Atleta
        </button>
      </div>
      {statusFilter !== 'ENDED' && athletes.length > 0 && (
        <AffiliatesFilterBar
          idPrefix="my-athletes-filter" showAffiliation={false} inlineSearch searchPlaceholder="Buscar por nome, @nickname ou cidade..."
          filters={filters} onFilterChange={onFilterChange} onReset={onReset}
          clubs={[]} states={states} rankingOrgs={rankingOrgs}
          filteredCount={filteredAthletes.length} totalCount={athletes.length}
        />
      )}
      {error && athletes.length === 0 ? (
        <TabErrorBanner message={error} onRetry={onRetry} />
      ) : loading && athletes.length === 0 ? (
        <div className="bg-telemetry-card rounded-xl shadow border border-telemetry-border/20 p-8 text-center"><p className="text-telemetry-text-muted text-sm">Carregando atletas do clube...</p></div>
      ) : athletes.length === 0 ? (
        <div className="bg-telemetry-card rounded-xl shadow border border-telemetry-border/20 p-8 text-center">
          <p className="text-telemetry-text-muted text-sm">{statusFilter === 'ENDED' ? 'Nenhum atleta desvinculado encontrado.' : 'Nenhum atleta cadastrado no clube.'}</p>
        </div>
      ) : statusFilter === 'ENDED' ? (
        <EndedAthletesList athletes={athletes} />
      ) : filteredAthletes.length === 0 ? (
        <div className="bg-telemetry-card rounded-xl shadow border border-telemetry-border/20 p-8 text-center"><p className="text-telemetry-text-muted text-sm">Nenhum atleta encontrado.</p></div>
      ) : (
        <div className="bg-telemetry-card rounded-xl shadow border border-telemetry-border/20">
          <AthleteTable athletes={rows} actions={actions} selectable selectedIds={selectedIds} onSelectChange={onSelectChange} onSelectAll={(checked) => onSelectAll(checked, visibleIds)} />
        </div>
      )}
      <LoadMoreButton hasMore={hasMore} loading={loadingMore} label="Carregar mais atletas" onClick={onLoadMore} />
      <AthletesTableModals
        editing={editing} onEditingChange={setEditing} viewing={viewing} onViewingChange={setViewing}
        onSave={handleSave} athleteToDelete={athleteToDelete} onDeleteChange={setAthleteToDelete}
        deleting={deleting} onConfirmDelete={handleDelete} linkData={linkData}
        onLinkOpenChange={(open) => setLinkData((prev) => ({ ...prev, open }))}
      />
    </div>
  );
}
