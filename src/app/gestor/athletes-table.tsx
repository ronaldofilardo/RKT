'use client';

import { useMemo, useState } from 'react';
import type { AthleteItem } from './types';
import type { AthleteTableRowData } from '@/components/athlete/athlete-table.types';
import { AthleteTable } from '@/components/athlete/athlete-table';
import { TabErrorBanner } from '@/components/ui/tab-error-banner';
import { StatusFilterTabs, type ClubStatusFilter } from './status-filter-tabs';
import { EndedAthletesList } from './ended-athletes-list';
import { AthletesTableModals } from './athletes-table-modals';
import { toAthleteTableRow } from './athlete-row-data';
import { useAthletesTableHandlers } from './use-athletes-table';

interface AthletesTableProps {
  athletes: AthleteItem[]; loading?: boolean; error?: string | null; onRetry?: () => void;
  statusFilter?: ClubStatusFilter; onStatusFilterChange?: (next: ClubStatusFilter) => void;
  selectedIds: string[]; isReadOnly?: boolean;
  onSelectChange: (id: string, checked: boolean) => void; onSelectAll: (checked: boolean) => void;
  onCreateAthlete: () => void; onRefresh?: () => void;
}

export function AthletesTable({
  athletes, loading = false, error = null, onRetry, statusFilter = 'ACTIVE', onStatusFilterChange,
  selectedIds, isReadOnly = false, onSelectChange, onSelectAll, onCreateAthlete, onRefresh,
}: AthletesTableProps) {
  const [viewing, setViewing] = useState<AthleteItem | null>(null);
  const {
    editing, setEditing, athleteToDelete, setAthleteToDelete, deleting, togglingId,
    linkData, setLinkData, handleGenerateLink, handleSave, handleToggleActive, handleDelete,
  } = useAthletesTableHandlers({ onRefresh });
  const rows = useMemo(() => athletes.map(toAthleteTableRow), [athletes]);
  const itemById = useMemo(() => new Map(athletes.map((a) => [a.player.id, a])), [athletes]);

  const actions = (row: AthleteTableRowData) => {
    const item = itemById.get(row.id);
    const isUnder18 = Boolean(row.isMinor);
    const hideLink = isUnder18 ? (row.status === 'ACTIVE' && row.guardianStatus === 'ACTIVE') : row.status === 'ACTIVE';
    return {
      onView: () => { if (item) setViewing(item); }, onEdit: () => { if (item) setEditing(item); },
      onDelete: () => { if (item) setAthleteToDelete(item); },
      onToggleActive: item ? () => { void handleToggleActive(item); } : undefined,
      clubStatus: row.clubStatus, togglingActive: togglingId === row.id,
      onGenerateLink: hideLink ? undefined : () => { void handleGenerateLink(row.id, row.name, 'LINK'); },
      onEcaConsent: isUnder18 ? () => { void handleGenerateLink(row.id, row.name, 'ECA', Boolean(row.isConsented)); } : undefined,
      canDelete: true, hasAccount: Boolean(item?.player.user), isUnder18, isMinorConsented: Boolean(row.isConsented),
    };
  };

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
      {error && athletes.length === 0 ? (
        <TabErrorBanner message={error} onRetry={onRetry} />
      ) : loading && athletes.length === 0 ? (
        <div className="bg-telemetry-card rounded-xl shadow border border-telemetry-border/20 p-8 text-center"><p className="text-telemetry-text-muted text-sm">Carregando atletas do clube...</p></div>
      ) : athletes.length === 0 ? (
        <div className="bg-telemetry-card rounded-xl shadow border border-telemetry-border/20 p-8 text-center">
          <p className="text-telemetry-text-muted text-sm">
            {statusFilter === 'ENDED' ? 'Nenhum atleta desvinculado encontrado.' : 'Nenhum atleta cadastrado no clube.'}
          </p>
        </div>
      ) : statusFilter === 'ENDED' ? (
        <EndedAthletesList athletes={athletes} />
      ) : (
        <div className="bg-telemetry-card rounded-xl shadow border border-telemetry-border/20">
          <AthleteTable athletes={rows} actions={actions} selectable selectedIds={selectedIds} onSelectChange={onSelectChange} onSelectAll={onSelectAll} />
        </div>
      )}
      <AthletesTableModals
        editing={editing} onEditingChange={setEditing} viewing={viewing} onViewingChange={setViewing}
        onSave={handleSave} athleteToDelete={athleteToDelete} onDeleteChange={setAthleteToDelete}
        deleting={deleting} onConfirmDelete={handleDelete} linkData={linkData}
        onLinkOpenChange={(open) => setLinkData((prev) => ({ ...prev, open }))}
      />
    </div>
  );
}
