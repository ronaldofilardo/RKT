'use client';

import React, { useMemo, useState } from 'react';
import { computeSpectatorStats } from '@/core/spectate/spectator-stats';
import type { SpectatorView } from '@/core/spectate/types';
import { SpectatorTimeline } from './SpectatorTimeline';
import { SpectatorPointsViewToggle } from './SpectatorPointsViewToggle';
import { SpectatorRibbonInspect } from './SpectatorRibbonInspect';
import { SpectatorStatsPanel, SpectatorSummaryPanel } from './SpectatorStatsPanels';
import { SpectatorScoreGuide } from './SpectatorScoreGuide';
import { getWinnerInitials } from './spectator-timeline-initials.logic';

export function SpectatorTabs({
  view,
  showLegendTooltips = true,
  isGuestView = false,
}: {
  view: SpectatorView;
  showLegendTooltips?: boolean;
  isGuestView?: boolean;
}) {
  const [activeTab, setActiveTab] = useState<'points' | 'summary' | 'stats'>('points');
  const [viewMode, setViewMode] = useState<'ribbon' | 'list'>('ribbon');
  const [selectedSeq, setSelectedSeq] = useState<number | null>(() => view.points[view.points.length - 1]?.seq ?? null);
  const [showScoreGuide, setShowScoreGuide] = useState(false);

  const side1 = view.match.sides[0];
  const side2 = view.match.sides[1];
  const { side1: s1, side2: s2 } = useMemo(() => computeSpectatorStats(view.points), [view.points]);
  const inspected = view.points.find((p) => p.seq === selectedSeq) ?? view.points[view.points.length - 1] ?? null;
  const showPinnedInspect = activeTab === 'points' && viewMode === 'ribbon' && view.points.length > 0;

  return (
    <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
      <div className="shrink-0 flex items-center justify-between gap-1 border-b border-telemetry-border/10 bg-telemetry-card px-2">
        <div className="flex">
          {(['points', 'summary', 'stats'] as const).map((tab) => {
            const labels = { points: 'Pontos', summary: 'Resumo', stats: 'Estatísticas' };
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-2 text-[13px] font-medium font-sans tabular-nums transition-colors border-b-2 -mb-[1px] ${
                  isActive ? 'text-telemetry-volt border-telemetry-volt' : 'text-telemetry-text-muted border-transparent hover:text-telemetry-text-primary'
                }`}
              >
                {labels[tab]}
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-1.5">
          {isGuestView && (
            <button
              type="button"
              onClick={() => setShowScoreGuide((v) => !v)}
              aria-pressed={showScoreGuide}
              aria-label="Como ler o placar"
              title="Como ler o placar"
              className={`!min-h-0 inline-flex h-6 w-6 items-center justify-center rounded-full border text-[11px] font-bold transition-colors ${
                showScoreGuide ? 'border-telemetry-volt bg-telemetry-volt text-telemetry-base' : 'border-telemetry-border/30 text-telemetry-text-muted hover:text-telemetry-text-primary'
              }`}
            >
              ?
            </button>
          )}
          {activeTab === 'points' && view.points.length > 0 && (
            <SpectatorPointsViewToggle viewMode={viewMode} onChange={setViewMode} />
          )}
        </div>
      </div>

      {isGuestView && showScoreGuide && <SpectatorScoreGuide onClose={() => setShowScoreGuide(false)} />}

      <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden scrollbar-hide py-2">
        {activeTab === 'points' && (
          <SpectatorTimeline
            points={view.points}
            side1Label={side1.label}
            side2Label={side2.label}
            markers={view.markers ?? []}
            viewMode={viewMode}
            showLegendTooltips={showLegendTooltips}
            selectedSeq={selectedSeq}
            onSelectSeq={setSelectedSeq}
            isGuestView={isGuestView}
          />
        )}
        {activeTab === 'summary' && <SpectatorSummaryPanel side1Label={side1.label} side2Label={side2.label} s1={s1} s2={s2} />}
        {activeTab === 'stats' && <SpectatorStatsPanel side1Label={side1.label} side2Label={side2.label} s1={s1} s2={s2} />}
      </div>

      {showPinnedInspect && (
        <div className="shrink-0 border-t border-telemetry-border/15 bg-telemetry-card px-3 py-2">
          <SpectatorRibbonInspect
            point={inspected}
            allPoints={view.points}
            side1Initials={getWinnerInitials(side1.label)}
            side2Initials={getWinnerInitials(side2.label)}
            showLegendTooltips={showLegendTooltips}
          />
        </div>
      )}
    </div>
  );
}
