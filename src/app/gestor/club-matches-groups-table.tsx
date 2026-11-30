import { Fragment } from 'react';
import type { ClubMatchItem } from './types';
import type { ClubMatchGroup } from './group-club-matches.logic';
import type { SortDirection } from './club-matches-sort.logic';
import { ClubMatchRow } from './club-match-row';
import { ClubMatchGroupHeader } from './club-match-group-header';

interface ClubMatchesGroupsTableProps {
  groups: ClubMatchGroup[];
  headCells: string[];
  sortDirection: SortDirection;
  collapsed: Set<string>;
  currentUserId?: string;
  currentUserRole?: string;
  floating?: { open: (matchId: string, title: string) => void } | null;
  onSortToggle: () => void;
  onToggleCollapse: (key: string) => void;
  onAssignCoach?: (match: ClubMatchItem) => void;
  onDeleteMatch?: (match: ClubMatchItem) => void;
  onRequestDeleteMatch?: (match: ClubMatchItem, reason?: string) => void;
  onAnnotateMatch?: (match: ClubMatchItem) => void;
  onEditMatchInfo?: (match: ClubMatchItem) => void;
}

/** Cabeçalho ordenável por data e linhas de cada grupo de partidas do clube. */
export function ClubMatchesGroupsTable({
  groups, headCells, sortDirection, collapsed, currentUserId, currentUserRole, floating,
  onSortToggle, onToggleCollapse, onAssignCoach, onDeleteMatch, onRequestDeleteMatch, onAnnotateMatch, onEditMatchInfo,
}: ClubMatchesGroupsTableProps) {
  return (
    <table className="w-full min-w-[640px] text-left border-collapse">
      <thead>
        <tr className="border-b border-telemetry-border/40">
          {headCells.map((cell) => {
            if (cell === 'Data') {
              return (
                <th
                  key={cell}
                  className="px-3 py-4 text-sm font-medium text-telemetry-text-primary cursor-pointer select-none hover:text-telemetry-volt transition-colors"
                  onClick={onSortToggle}
                  aria-label="Ordenar por data"
                  style={{ userSelect: 'none' }}
                >
                  <div className="flex items-center gap-1.5">
                    <span>Data</span>
                    <span className="inline-flex" aria-hidden="true">
                      {sortDirection === 'asc' ? '▲' : '▼'}
                    </span>
                  </div>
                </th>
              );
            }
            return <th key={cell} className="px-3 py-4 text-sm font-medium text-telemetry-text-primary">{cell}</th>;
          })}
        </tr>
      </thead>
      {groups.map((group) => {
        const isCollapsed = collapsed.has(group.key);
        return (
          <tbody key={group.key} className="divide-y divide-telemetry-border/20">
            <ClubMatchGroupHeader
              group={group}
              colSpan={headCells.length}
              collapsed={isCollapsed}
              onToggleCollapse={onToggleCollapse}
              onAssignCoach={onAssignCoach}
              onAnnotateCoach={onAnnotateMatch}
              currentUserId={currentUserId}
            />
            {!isCollapsed && group.matches.length === 0 && (
              <tr><td colSpan={headCells.length} className="px-3 py-3 text-xs text-telemetry-text-muted italic">Nenhuma anotação iniciada ainda para esta partida.</td></tr>
            )}
            {!isCollapsed && group.matches.map((m) => (
              <Fragment key={m.id}>
                <ClubMatchRow match={m} currentUserId={currentUserId} currentUserRole={currentUserRole} floating={floating} onAssign={onAssignCoach} onAnnotate={onAnnotateMatch} onDelete={onDeleteMatch} onRequestDelete={onRequestDeleteMatch} onEditInfo={onEditMatchInfo} />
              </Fragment>
            ))}
          </tbody>
        );
      })}
    </table>
  );
}
