import type { ClubMatchItem } from './types';
import type { ClubMatchGroup } from './group-club-matches.logic';
import type { SortDirection } from './club-matches-sort.logic';
import { ClubMatchRow } from './club-match-row';

interface ClubMatchesGroupsTableProps {
  groups: ClubMatchGroup[];
  headCells: string[];
  sortDirection: SortDirection;
  isReadOnly?: boolean;
  currentUserId?: string;
  currentUserRole?: string;
  floating?: { open: (matchId: string, title: string) => void } | null;
  onSortToggle: () => void;
  onAssignCoach?: (match: ClubMatchItem) => void;
  onFinishMatch?: (match: ClubMatchItem) => void;
  onDeleteMatch?: (match: ClubMatchItem) => void;
  onRequestDeleteMatch?: (match: ClubMatchItem, reason?: string) => void;
  onAnnotateMatch?: (match: ClubMatchItem) => void;
  onEditMatchInfo?: (match: ClubMatchItem) => void;
}

/** Cabeçalho ordenável por data e linhas consolidadas (1 linha por partida). */
export function ClubMatchesGroupsTable({
  groups, headCells, sortDirection, isReadOnly = false, currentUserId, currentUserRole, floating,
  onSortToggle, onAssignCoach, onFinishMatch, onDeleteMatch, onRequestDeleteMatch, onAnnotateMatch, onEditMatchInfo,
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
                  className="px-3 py-3.5 text-sm font-medium text-telemetry-text-primary cursor-pointer select-none hover:text-telemetry-volt transition-colors"
                  onClick={onSortToggle}
                  aria-label="Ordenar por data"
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
            return <th key={cell} className="px-3 py-3.5 text-sm font-medium text-telemetry-text-primary">{cell}</th>;
          })}
        </tr>
      </thead>
      <tbody className="divide-y divide-telemetry-border/20">
        {groups.map((group) => (
          <ClubMatchRow
            key={group.key}
            group={group}
            isReadOnly={isReadOnly}
            currentUserId={currentUserId}
            currentUserRole={currentUserRole}
            floating={floating}
            onAssign={onAssignCoach}
            onAnnotate={onAnnotateMatch}
            onFinish={onFinishMatch}
            onDelete={onDeleteMatch}
            onRequestDelete={onRequestDeleteMatch}
            onEditInfo={onEditMatchInfo}
          />
        ))}
      </tbody>
    </table>
  );
}
