'use client';

import { useState, useMemo } from 'react';
import type { ClubMatchItem } from './types';
import type { ClubMatchGroup } from './group-club-matches.logic';
import type { ClubAnnotatorOption } from './club-matches-filter.logic';
import { ClubMatchesFilterBar } from './club-matches-filter-bar';
import { ClubMatchesGroupsTable } from './club-matches-groups-table';
import { sortGroupsByDate, sortMatches, type SortDirection } from './club-matches-sort.logic';

interface MyClubPanelProps {
  groups: ClubMatchGroup[];
  annotators: ClubAnnotatorOption[];
  annotator: string;
  onlyDesignated: boolean;
  onlyMine?: boolean;
  isReadOnly?: boolean;
  headCells: string[];
  currentUserId?: string;
  currentUserRole?: string;
  floating?: { open: (matchId: string, title: string) => void } | null;
  onAnnotatorChange: (a: string) => void;
  onOnlyDesignatedChange: (v: boolean) => void;
  onOnlyMineChange?: (v: boolean) => void;
  onCreateMatch?: () => void;
  onAssignCoach?: (match: ClubMatchItem) => void;
  onFinishMatch?: (match: ClubMatchItem) => void;
  onDeleteMatch?: (match: ClubMatchItem) => void;
  onRequestDeleteMatch?: (match: ClubMatchItem, reason?: string) => void;
  onAnnotateMatch?: (match: ClubMatchItem) => void;
  onEditMatchInfo?: (match: ClubMatchItem) => void;
  hasMore?: boolean;
  loadingMore?: boolean;
  onLoadMore?: () => void;
}

export function ClubMatchesMyClubPanel({
  groups, annotators, annotator, onlyDesignated, onlyMine = false, isReadOnly = false, headCells,
  currentUserId, currentUserRole, floating, onAnnotatorChange, onOnlyDesignatedChange, onOnlyMineChange,
  onCreateMatch, onAssignCoach, onFinishMatch, onDeleteMatch, onRequestDeleteMatch, onAnnotateMatch, onEditMatchInfo,
  hasMore, loadingMore, onLoadMore,
}: MyClubPanelProps) {
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  const sortedGroups = useMemo(() => {
    const withSortedMatches = groups.map((group) => ({ ...group, matches: sortMatches(group.matches, sortDirection) }));
    return sortGroupsByDate(withSortedMatches, sortDirection);
  }, [groups, sortDirection]);

  const toggleSortDirection = () => setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));

  return (
    <div id="subtab-panel-my-club" role="tabpanel" aria-labelledby="subtab-my-club" className="space-y-6">
      <ClubMatchesFilterBar
        annotators={annotators} annotator={annotator} onlyDesignated={onlyDesignated} onlyMine={onlyMine} isReadOnly={isReadOnly}
        onAnnotatorChange={onAnnotatorChange} onOnlyDesignatedChange={onOnlyDesignatedChange}
        onOnlyMineChange={currentUserId ? onOnlyMineChange : undefined} onCreateMatch={onCreateMatch}
        hasMore={hasMore} loadingMore={loadingMore} onLoadMore={onLoadMore}
      />
      {sortedGroups.length === 0 ? (
        <div className="bg-telemetry-card rounded-xl shadow border border-telemetry-border/20 p-8 text-center">
          <p className="text-telemetry-text-muted text-sm">Nenhuma partida registrada por treinadores ou atletas deste clube ainda.</p>
        </div>
      ) : (
        <div className="bg-telemetry-card rounded-xl shadow border border-telemetry-border/20 overflow-x-auto">
          <ClubMatchesGroupsTable
            groups={sortedGroups} headCells={headCells} sortDirection={sortDirection} isReadOnly={isReadOnly}
            onSortToggle={toggleSortDirection}
            currentUserId={currentUserId} currentUserRole={currentUserRole} floating={floating}
            onAssignCoach={onAssignCoach} onAnnotateMatch={onAnnotateMatch} onFinishMatch={onFinishMatch}
            onDeleteMatch={onDeleteMatch} onRequestDeleteMatch={onRequestDeleteMatch} onEditMatchInfo={onEditMatchInfo}
          />
        </div>
      )}
    </div>
  );
}
