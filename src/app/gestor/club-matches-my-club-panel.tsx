'use client';

import { Fragment, useState, useMemo } from 'react';
import type { ClubMatchItem } from './types';
import type { ClubMatchGroup, ClubAnnotatorOption } from './group-club-matches.logic';
import { ClubMatchRow } from './club-match-row';
import { ClubMatchGroupHeader } from './club-match-group-header';
import { ClubMatchesFilterBar } from './club-matches-filter-bar';

type SortDirection = 'asc' | 'desc';

interface MyClubPanelProps {
  groups: ClubMatchGroup[];
  annotators: ClubAnnotatorOption[];
  annotator: string;
  onlyDesignated: boolean;
  collapsed: Set<string>;
  headCells: string[];
  currentUserId?: string;
  currentUserRole?: string;
  floating?: { open: (matchId: string, title: string) => void } | null;
  onAnnotatorChange: (a: string) => void;
  onOnlyDesignatedChange: (v: boolean) => void;
  onToggleCollapse: (key: string) => void;
  onCreateMatch?: () => void;
  onAssignCoach?: (match: ClubMatchItem) => void;
  onDeleteMatch?: (match: ClubMatchItem) => void;
  onRequestDeleteMatch?: (match: ClubMatchItem, reason?: string) => void;
  onAnnotateMatch?: (match: ClubMatchItem) => void;
  onEditMatchInfo?: (match: ClubMatchItem) => void;
}

function getMatchDate(match: ClubMatchItem): string {
  return match.scheduledAt ?? match.createdAt;
}

function sortMatches(matches: ClubMatchItem[], direction: SortDirection): ClubMatchItem[] {
  return [...matches].sort((a, b) => {
    const dateA = new Date(getMatchDate(a)).getTime();
    const dateB = new Date(getMatchDate(b)).getTime();
    return direction === 'asc' ? dateA - dateB : dateB - dateA;
  });
}

export function ClubMatchesMyClubPanel({
  groups, annotators, annotator, onlyDesignated, collapsed, headCells,
  currentUserId, currentUserRole, floating, onAnnotatorChange, onOnlyDesignatedChange, onToggleCollapse,
  onCreateMatch, onAssignCoach, onDeleteMatch, onRequestDeleteMatch, onAnnotateMatch, onEditMatchInfo,
}: MyClubPanelProps) {
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  const sortedGroups = useMemo(() => {
    return groups.map((group) => ({
      ...group,
      matches: sortMatches(group.matches, sortDirection),
    }));
  }, [groups, sortDirection]);

  const handleSortToggle = () => {
    setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
  };

  return (
    <div id="subtab-panel-my-club" role="tabpanel" aria-labelledby="subtab-my-club" className="space-y-6">
      <ClubMatchesFilterBar
        annotators={annotators} annotator={annotator} onlyDesignated={onlyDesignated}
        onAnnotatorChange={onAnnotatorChange} onOnlyDesignatedChange={onOnlyDesignatedChange} onCreateMatch={onCreateMatch}
      />
      {sortedGroups.length === 0 ? (
        <div className="bg-telemetry-card rounded-xl shadow border border-telemetry-border/20 p-8 text-center">
          <p className="text-telemetry-text-muted text-sm">Nenhuma partida registrada por treinadores ou atletas deste clube ainda.</p>
        </div>
      ) : (
        <div className="bg-telemetry-card rounded-xl shadow border border-telemetry-border/20 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left border-collapse">
            <thead>
              <tr className="border-b border-telemetry-border/40">
                {headCells.map((cell) => {
                  if (cell === 'Data') {
                    return (
                      <th
                        key={cell}
                        className="px-3 py-4 text-sm font-medium text-telemetry-text-primary cursor-pointer select-none hover:text-telemetry-volt transition-colors"
                        onClick={handleSortToggle}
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
            {sortedGroups.map((group) => {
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
        </div>
      )}
    </div>
  );
}
