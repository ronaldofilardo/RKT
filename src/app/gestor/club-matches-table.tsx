'use client';

import { useState } from 'react';
import type { ClubMatchItem } from './types';
import { ExternalScheduledMatchesSection } from './external-scheduled-matches-section';
import { groupClubMatches } from './group-club-matches.logic';
import { filterByAnnotator, filterMatchesByAthleteName, listAnnotators } from './club-matches-filter.logic';
import { useFloatingSpectatorOptional } from '@/contexts/FloatingSpectatorContext';
import { TabErrorBanner } from '@/components/ui/tab-error-banner';
import { ClubMatchesSubTabs } from './club-matches-sub-tabs';
import { ClubMatchesMyClubPanel } from './club-matches-my-club-panel';

export type MatchSubTab = 'my_club' | 'others';

interface ClubMatchesTableProps {
  matches: ClubMatchItem[];
  externalMatches?: ClubMatchItem[];
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  hasMore?: boolean;
  loadingMore?: boolean;
  onLoadMore?: () => void;
  isReadOnly?: boolean;
  currentUserId?: string;
  currentUserRole?: string;
  onCreateMatch?: () => void;
  onAssignCoach?: (match: ClubMatchItem) => void;
  onFinishMatch?: (match: ClubMatchItem) => void;
  onDeleteMatch?: (match: ClubMatchItem) => void;
  onRequestDeleteMatch?: (match: ClubMatchItem, reason?: string) => void;
  onAnnotateMatch?: (match: ClubMatchItem) => void;
  onEditMatchInfo?: (match: ClubMatchItem) => void;
}

const HEAD_CELLS = ['Data', 'Confronto', 'Anotadores / Status', 'Ações'];

export function ClubMatchesTable({
  matches, externalMatches = [], loading, error = null, onRetry, hasMore, loadingMore, onLoadMore, isReadOnly = false,
  currentUserId, currentUserRole, onCreateMatch, onAssignCoach, onFinishMatch, onDeleteMatch,
  onRequestDeleteMatch, onAnnotateMatch, onEditMatchInfo,
}: ClubMatchesTableProps) {
  const floating = useFloatingSpectatorOptional();
  const [subTab, setSubTab] = useState<MatchSubTab>('my_club');
  const [annotator, setAnnotator] = useState('');
  const [athleteSearch, setAthleteSearch] = useState('');
  const [onlyDesignated, setOnlyDesignated] = useState(false);
  const [onlyMine, setOnlyMine] = useState(false);

  const annotators = listAnnotators(matches);
  const byAnnotator = filterByAnnotator(matches, annotator || null, onlyDesignated, onlyMine, currentUserId);
  const groups = groupClubMatches(filterMatchesByAthleteName(byAnnotator, athleteSearch));

  if (error && matches.length === 0) return <TabErrorBanner message={error} onRetry={onRetry} />;
  if (loading) {
    return (
      <div className="bg-telemetry-card rounded-xl shadow border border-telemetry-border/20 p-8 text-center">
        <p className="text-telemetry-text-muted text-sm">Carregando partidas do clube...</p>
      </div>
    );
  }

  return (
    <div className="p-0 sm:p-6 space-y-6">
      <ClubMatchesSubTabs subTab={subTab} onSubTabChange={setSubTab} />

      {subTab === 'my_club' ? (
        <div className="space-y-4">
          <ClubMatchesMyClubPanel
            groups={groups} annotators={annotators} annotator={annotator} athleteSearch={athleteSearch}
            onlyDesignated={onlyDesignated} onlyMine={onlyMine}
            isReadOnly={isReadOnly} headCells={HEAD_CELLS} currentUserId={currentUserId} currentUserRole={currentUserRole} floating={floating}
            onAnnotatorChange={setAnnotator} onAthleteSearchChange={setAthleteSearch}
            onOnlyDesignatedChange={setOnlyDesignated} onOnlyMineChange={setOnlyMine}
            onCreateMatch={onCreateMatch} onAssignCoach={onAssignCoach} onFinishMatch={onFinishMatch} onDeleteMatch={onDeleteMatch}
            onRequestDeleteMatch={onRequestDeleteMatch} onAnnotateMatch={onAnnotateMatch} onEditMatchInfo={onEditMatchInfo}
            hasMore={hasMore} loadingMore={loadingMore} onLoadMore={onLoadMore} onRefresh={onRetry}
          />
        </div>
      ) : (
        <div id="subtab-panel-others" role="tabpanel" aria-labelledby="subtab-others" className="space-y-6">
          {externalMatches.length === 0 ? (
            <div className="bg-telemetry-card rounded-xl shadow border border-telemetry-border/20 p-8 text-center">
              <p className="text-telemetry-text-muted text-sm">
                Nenhuma partida agendada por outros clubes ou treinadores externos envolvendo atletas deste clube no momento.
              </p>
            </div>
          ) : (
            <ExternalScheduledMatchesSection
              externalMatches={externalMatches}
              onAssignCoach={onAssignCoach}
              onAnnotate={onAnnotateMatch}
              onEditInfo={onEditMatchInfo}
            />
          )}
        </div>
      )}
    </div>
  );
}
