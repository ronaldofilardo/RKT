'use client';

import { ScoreboardCard } from './ScoreboardCard';
import { LiveCountersBar, hasAnyLiveCounters } from './LiveCountersBar';
import { ScoringHeaderMeta } from './scoring-header-meta';
import { getFormatLabel, getFormatShortLabel } from '@/core/scoring/format-labels';
import { BrandLogo } from '@/components/ui/brand-logo';
import type { ScoringState } from '@/core/scoring/types';
import type { LiveMatchCounters } from '@/core/scoring/live-tactical-insights';

interface ScoringHeaderProps {
  match: {
    player1: { id: string; name: string; club?: string | null; state?: string | null };
    player2: { id: string; name: string; club?: string | null; state?: string | null };
    player1Partner?: { id: string; name: string } | null;
    player2Partner?: { id: string; name: string } | null;
    format: string;
    tournamentName?: string | null;
    category?: string | null;
    round?: number | null;
  };
  effectiveScoreState: ScoringState | null;
  isSuspended: boolean;
  liveCounters: LiveMatchCounters;
  completedSetsCount: number;
  p1IsServing: boolean;
  p2IsServing: boolean;
  onOpenSetSummary: () => void;
  tacticalBanner?: React.ReactNode;
}

export function ScoringHeader({
  match,
  effectiveScoreState,
  isSuspended,
  liveCounters,
  completedSetsCount,
  p1IsServing,
  p2IsServing,
  onOpenSetSummary,
  tacticalBanner,
}: ScoringHeaderProps) {
  const showLiveCounters = hasAnyLiveCounters(liveCounters);

  return (
    <div className="flex flex-col gap-1 items-stretch flex-shrink-0 w-full">
      <div className="flex items-stretch gap-2 w-full">
        <div className="flex-shrink-0 flex items-center justify-center rounded-xl bg-telemetry-card/90 border border-telemetry-border/10 px-1.5 py-1 shadow-md">
          <BrandLogo size="md" className="h-14 w-auto" />
        </div>
        <div className="flex-1 min-w-0">
          <ScoreboardCard
            player1={match.player1}
            player2={match.player2}
            player1Partner={match.player1Partner ?? undefined}
            player2Partner={match.player2Partner ?? undefined}
            scoreState={effectiveScoreState}
            isSuspended={isSuspended}
            format={match.format}
            headerLabel={getFormatShortLabel(match.format)}
            headerTitle={getFormatLabel(match.format)}
            className="w-full h-full"
          />
        </div>
      </div>

      {showLiveCounters && (
        <LiveCountersBar
          counters={liveCounters}
          player1Name={match.player1.name}
          player2Name={match.player2.name}
          completedSetsCount={completedSetsCount}
          onOpenSetSummary={onOpenSetSummary}
          p1IsServing={p1IsServing}
          p2IsServing={p2IsServing}
        />
      )}

      <ScoringHeaderMeta
        tournamentName={match.tournamentName}
        round={match.round}
      />

      {tacticalBanner}
    </div>
  );
}
