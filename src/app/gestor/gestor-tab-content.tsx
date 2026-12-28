'use client';

import dynamic from 'next/dynamic';
import type { CoachItem, AthleteItem, ClubMatchItem, PendingRequestItem, GestorTab } from './types';
import type { UnlinkRequestItem } from './unlink-requests-panel';
import type { AffiliateAthleteItem } from './affiliates.types';
import type { ClubStatusFilter } from './status-filter-tabs';
import type { GestorLoadingTabs, GestorErrorTabs } from './use-gestor-paginated-fetch.logic';
import { CoachesTable } from './coaches-table';

const AthletesSection = dynamic(() => import('./athletes-section').then((m) => m.AthletesSection));
const ClubMatchesTable = dynamic(() => import('./club-matches-table').then((m) => m.ClubMatchesTable));
const ClubInfo = dynamic(() => import('./club-info').then((m) => m.ClubInfo));
const GestorHelpTab = dynamic(() => import('./gestor-help-tab').then((m) => m.GestorHelpTab));

interface GestorTabContentProps {
  tab: GestorTab; currentUserId: string; isReadOnly: boolean;
  coaches: CoachItem[]; athletes: AthleteItem[]; matches: ClubMatchItem[]; externalMatches: ClubMatchItem[];
  affiliates: AffiliateAthleteItem[]; requests: PendingRequestItem[]; unlinkRequests: UnlinkRequestItem[];
  loadingTabs: GestorLoadingTabs; tabErrors: GestorErrorTabs;
  coachFilter: ClubStatusFilter; athleteFilter: ClubStatusFilter;
  onCoachFilterChange: (next: ClubStatusFilter) => void; onAthleteFilterChange: (next: ClubStatusFilter) => void;
  matchesHasMore: boolean; loadingMoreMatches: boolean; affiliatesHasMore: boolean; loadingMoreAffiliates: boolean;
  athletesHasMore?: boolean; loadingMoreAthletes?: boolean; onLoadMoreAthletes?: () => void;
  coachSelected: string[]; athleteSelected: string[];
  setCoachSelected: React.Dispatch<React.SetStateAction<string[]>>;
  setAthleteSelected: React.Dispatch<React.SetStateAction<string[]>>;
  onCreateCoach: () => void; onCreateAthlete: () => void; onCreateMatch: () => void;
  onAssignCoach: (m: ClubMatchItem) => void; onFinishMatch: (m: ClubMatchItem) => void; onDeleteMatch: (m: ClubMatchItem) => void;
  onAnnotateMatch: (m: ClubMatchItem) => void; onEditMatchInfo: (m: ClubMatchItem) => void;
  onLoadMoreMatches: () => void; onLoadMoreAffiliates: () => void;
  onLoadAffiliates: () => void; onRetryAffiliates: () => void;
  onRefreshCoaches: () => void; onRefreshAthletes: () => Promise<void>;
  onRefreshMatches: () => void; onRefreshRequests: () => void; onRefreshUnlink: () => void;
}

export function GestorTabContent(props: GestorTabContentProps) {
  const { tab } = props;
  return (
    <div className="space-y-6">
      {tab === 'coaches' && (
        <CoachesTable
          coaches={props.coaches} loading={props.loadingTabs.coaches} error={props.tabErrors.coaches}
          onRetry={props.onRefreshCoaches} statusFilter={props.coachFilter} onStatusFilterChange={props.onCoachFilterChange}
          isReadOnly={props.isReadOnly} selectedIds={props.coachSelected}
          onSelectChange={(id, chk) => props.setCoachSelected((p) => chk ? [...p, id] : p.filter((x) => x !== id))}
          onSelectAll={(chk) => props.setCoachSelected(chk ? props.coaches.map((c) => c.user.id) : [])}
          onCreateCoach={props.onCreateCoach} onRefresh={props.onRefreshCoaches}
        />
      )}
      {(tab === 'athletes' || tab === 'solicitacoes') && (
        <AthletesSection
          athletes={props.athletes} athletesLoading={props.loadingTabs.athletes} athletesError={props.tabErrors.athletes}
          onRetryAthletes={() => { void props.onRefreshAthletes(); }}
          athleteFilter={props.athleteFilter} onAthleteFilterChange={props.onAthleteFilterChange}
          athletesHasMore={props.athletesHasMore} loadingMoreAthletes={props.loadingMoreAthletes} onLoadMoreAthletes={props.onLoadMoreAthletes}
          affiliates={props.affiliates} affiliatesLoading={props.loadingTabs.affiliates} affiliatesError={props.tabErrors.affiliates}
          onRetryAffiliates={props.onRetryAffiliates} affiliatesHasMore={props.affiliatesHasMore} loadingMoreAffiliates={props.loadingMoreAffiliates}
          onLoadMoreAffiliates={props.onLoadMoreAffiliates} requests={props.requests}
          unlinkRequests={props.unlinkRequests} unlinkLoading={props.loadingTabs.unlinkRequests}
          unlinkError={props.tabErrors.unlinkRequests} onRefreshUnlink={props.onRefreshUnlink}
          isReadOnly={props.isReadOnly}
          selectedIds={props.athleteSelected}
          onSelectChange={(id, chk) => props.setAthleteSelected((p) => chk ? [...p, id] : p.filter((x) => x !== id))}
          onSelectAll={(chk, ids) => props.setAthleteSelected(chk ? (ids ?? props.athletes.map((a) => a.player.id)) : [])}
          onCreateAthlete={props.onCreateAthlete} onRefresh={() => { void props.onRefreshAthletes(); }}
          onLoadAffiliates={props.onLoadAffiliates} onRefreshRequests={props.onRefreshRequests}
        />
      )}
      {tab === 'matches' && (
        <ClubMatchesTable
          matches={props.matches} externalMatches={props.externalMatches}
          loading={props.loadingTabs.matches} error={props.tabErrors.matches} onRetry={props.onRefreshMatches}
          hasMore={props.matchesHasMore} loadingMore={props.loadingMoreMatches} onLoadMore={props.onLoadMoreMatches}
          currentUserId={props.currentUserId} currentUserRole="GESTOR" isReadOnly={props.isReadOnly}
          onCreateMatch={props.onCreateMatch} onAssignCoach={props.onAssignCoach} onFinishMatch={props.onFinishMatch}
          onDeleteMatch={props.onDeleteMatch} onRequestDeleteMatch={() => {}}
          onAnnotateMatch={props.onAnnotateMatch} onEditMatchInfo={props.onEditMatchInfo}
        />
      )}
      {tab === 'club' && <ClubInfo />}
      {tab === 'help' && <GestorHelpTab />}
    </div>
  );
}
