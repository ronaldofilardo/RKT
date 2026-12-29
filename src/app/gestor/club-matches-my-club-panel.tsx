'use client';

import { useState, useMemo } from 'react';
import { useIsMobile } from '@/hooks/use-is-mobile';
import type { ClubMatchItem } from './types';
import type { ClubMatchGroup } from './group-club-matches.logic';
import type { ClubAnnotatorOption } from './club-matches-filter.logic';
import { ClubMatchesFilterBar } from './club-matches-filter-bar';
import { ClubMatchesGroupsTable } from './club-matches-groups-table';
import { ClubMatchMobileCard } from './club-match-mobile-card';
import { sortGroups, sortMatches, type SortDirection, type SortField } from './club-matches-sort.logic';

interface MyClubPanelProps {
  groups: ClubMatchGroup[];
  annotators: ClubAnnotatorOption[];
  annotator: string;
  athleteSearch?: string;
  onlyDesignated: boolean;
  onlyMine?: boolean;
  isReadOnly?: boolean;
  headCells: string[];
  currentUserId?: string;
  currentUserRole?: string;
  floating?: { open: (matchId: string, title: string) => void } | null;
  onAnnotatorChange: (a: string) => void;
  onAthleteSearchChange?: (v: string) => void;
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
  onRefresh?: () => void;
}

export function ClubMatchesMyClubPanel({
  groups, annotators, annotator, athleteSearch = '', onlyDesignated, onlyMine = false, isReadOnly = false, headCells,
  currentUserId, currentUserRole, floating, onAnnotatorChange, onAthleteSearchChange, onOnlyDesignatedChange, onOnlyMineChange,
  onCreateMatch, onAssignCoach, onFinishMatch, onDeleteMatch, onRequestDeleteMatch, onAnnotateMatch, onEditMatchInfo,
  hasMore, loadingMore, onLoadMore, onRefresh,
}: MyClubPanelProps) {
  const isMobile = useIsMobile();
  const [sortField, setSortField] = useState<SortField>('createdAt');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  const sortedGroups = useMemo(() => {
    const withSortedMatches = groups.map((group) => ({ ...group, matches: sortMatches(group.matches, sortDirection) }));
    return sortGroups(withSortedMatches, sortField, sortDirection);
  }, [groups, sortField, sortDirection]);

  const toggleSortDirection = () => {
    if (sortField !== 'scheduledAt') {
      setSortField('scheduledAt');
      setSortDirection('asc');
      return;
    }
    setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
  };

  return (
    <div id="subtab-panel-my-club" role="tabpanel" aria-labelledby="subtab-my-club" className="space-y-6">
      <ClubMatchesFilterBar
        annotators={annotators} annotator={annotator} athleteSearch={athleteSearch} onlyDesignated={onlyDesignated} onlyMine={onlyMine} isReadOnly={isReadOnly}
        onAnnotatorChange={onAnnotatorChange} onAthleteSearchChange={onAthleteSearchChange} onOnlyDesignatedChange={onOnlyDesignatedChange}
        onOnlyMineChange={currentUserId ? onOnlyMineChange : undefined} onCreateMatch={onCreateMatch}
        hasMore={hasMore} loadingMore={loadingMore} onLoadMore={onLoadMore} onRefresh={onRefresh}
      />
      {sortedGroups.length === 0 ? (
        <div className="bg-telemetry-card rounded-xl shadow border border-telemetry-border/20 p-8 text-center">
          <p className="text-telemetry-text-muted text-sm">Nenhuma partida registrada por treinadores ou atletas deste clube ainda.</p>
        </div>
      ) : isMobile ? (
        <div className="space-y-2.5">
          {sortedGroups.map((group) => (
            <ClubMatchMobileCard key={group.key} group={group} isReadOnly={isReadOnly} currentUserId={currentUserId} currentUserRole={currentUserRole} floating={floating} onAssign={onAssignCoach} onAnnotate={onAnnotateMatch} onFinish={onFinishMatch} onDelete={onDeleteMatch} onEditInfo={onEditMatchInfo} />
          ))}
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
