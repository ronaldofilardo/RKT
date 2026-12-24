'use client';

import React, { useMemo, useState } from 'react';
import { computeSpectatorStats } from '@/core/spectate/spectator-stats';
import type { SpectatorView } from '@/core/spectate/types';
import { SpectatorTimeline } from './SpectatorTimeline';
import { SpectatorRibbonInspect } from './SpectatorRibbonInspect';
import { SpectatorStatsPanel, SpectatorSummaryPanel } from './SpectatorStatsPanels';
import { SpectatorScoreGuide } from './SpectatorScoreGuide';
import { SpectatorTabsHeader } from './SpectatorTabsHeader';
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

  const [side1, side2] = view.match.sides;
  const { side1: s1, side2: s2 } = useMemo(() => computeSpectatorStats(view.points), [view.points]);
  const inspected = view.points.find((p) => p.seq === selectedSeq) ?? view.points[view.points.length - 1] ?? null;
  const showPinnedInspect = activeTab === 'points' && viewMode === 'ribbon' && view.points.length > 0;

  return (
    <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
      <SpectatorTabsHeader
        activeTab={activeTab}
        onTabChange={setActiveTab}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        hasPoints={view.points.length > 0}
        isGuestView={isGuestView}
        showScoreGuide={showScoreGuide}
        onToggleScoreGuide={() => setShowScoreGuide((v) => !v)}
      />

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
