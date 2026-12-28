import type { AthleteItem } from './types';
import type { AthleteTableRowActions, AthleteTableRowData } from '@/components/athlete/athlete-table.types';

interface BuildAthleteRowActionsParams {
  row: AthleteTableRowData;
  item: AthleteItem | undefined;
  togglingId: string | null;
  onView: (item: AthleteItem) => void;
  onEdit: (item: AthleteItem) => void;
  onDelete: (item: AthleteItem) => void;
  onToggleActive: (item: AthleteItem) => Promise<void>;
  onGenerateLink: (id: string, name: string, mode: 'LINK' | 'ECA', isConsented?: boolean) => Promise<void>;
}

/** Constrói as ações de cada linha da tabela de atletas do gestor. */
export function buildAthleteRowActions(params: BuildAthleteRowActionsParams): AthleteTableRowActions {
  const { row, item, togglingId, onView, onEdit, onDelete, onToggleActive, onGenerateLink } = params;
  const isUnder18 = Boolean(row.isMinor);
  const hideLink = isUnder18
    ? (row.status === 'ACTIVE' && row.guardianStatus === 'ACTIVE')
    : row.status === 'ACTIVE';

  return {
    onView: () => { if (item) onView(item); },
    onEdit: () => { if (item) onEdit(item); },
    onDelete: () => { if (item) onDelete(item); },
    onToggleActive: item ? () => { void onToggleActive(item); } : undefined,
    clubStatus: row.clubStatus,
    togglingActive: togglingId === row.id,
    onGenerateLink: hideLink ? undefined : () => { void onGenerateLink(row.id, row.name, 'LINK'); },
    onEcaConsent: isUnder18
      ? () => { void onGenerateLink(row.id, row.name, 'ECA', Boolean(row.isConsented)); }
      : undefined,
    canDelete: true,
    hasAccount: Boolean(item?.player.user),
    isUnder18,
    isMinorConsented: Boolean(row.isConsented),
  };
}
