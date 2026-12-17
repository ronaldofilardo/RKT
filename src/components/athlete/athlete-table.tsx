'use client';

import { useMemo, useState } from 'react';
import { useIsMobile } from '@/hooks/use-is-mobile';
import type { AthleteTableRowActions, AthleteTableRowData } from './athlete-table.types';
import { AthleteTableRow } from './athlete-table-row';
import { AthleteMobileCard } from './athlete-mobile-card';
import { AthleteTableHeader } from './athlete-table-header';
import {
  nextSortState,
  sortAthleteRows,
  type AthleteSortState,
} from './athlete-table-sort.logic';

interface AthleteTableProps {
  athletes: AthleteTableRowData[];
  actions: (row: AthleteTableRowData) => AthleteTableRowActions;
  selectable?: boolean;
  selectedIds?: string[];
  onSelectChange?: (id: string, checked: boolean) => void;
  onSelectAll?: (checked: boolean) => void;
}

export function AthleteTable({
  athletes, actions, selectable, selectedIds = [], onSelectChange, onSelectAll,
}: AthleteTableProps) {
  const isMobile = useIsMobile(1024);
  const [sortState, setSortState] = useState<AthleteSortState>({ field: null, direction: 'asc' });
  const sortedAthletes = useMemo(
    () => sortAthleteRows(athletes, sortState.field, sortState.direction),
    [athletes, sortState.field, sortState.direction],
  );
  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const allSelected = sortedAthletes.length > 0 && sortedAthletes.every((a) => selectedSet.has(a.id));
  const showOrigin = useMemo(() => sortedAthletes.some((a) => Boolean(a.origin)), [sortedAthletes]);

  if (isMobile) {
    return (
      <div className="space-y-3 p-3">
        {sortedAthletes.map((row) => (
          <AthleteMobileCard
            key={row.id}
            athlete={row}
            actions={actions(row)}
            selectable={selectable}
            showOrigin={showOrigin}
            selected={selectedSet.has(row.id)}
            onSelect={(checked) => onSelectChange?.(row.id, checked)}
          />
        ))}
      </div>
    );
  }

  return (
    <div>
      <table className="w-full text-left border-collapse">
        <AthleteTableHeader
          selectable={selectable}
          allSelected={allSelected}
          sortState={sortState}
          onSelectAll={onSelectAll}
          onSort={(f) => setSortState((prev) => nextSortState(prev, f))}
        />
        <tbody className="divide-y divide-telemetry-border/20">
          {sortedAthletes.map((row) => (
            <AthleteTableRow
              key={row.id}
              athlete={row}
              actions={actions(row)}
              selectable={selectable}
              showOrigin={showOrigin}
              selected={selectedSet.has(row.id)}
              onSelect={(checked) => onSelectChange?.(row.id, checked)}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
