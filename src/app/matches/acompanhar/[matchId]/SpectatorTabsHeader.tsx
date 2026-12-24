'use client';

import React from 'react';
import { SpectatorPointsViewToggle } from './SpectatorPointsViewToggle';

interface SpectatorTabsHeaderProps {
  activeTab: 'points' | 'summary' | 'stats';
  onTabChange: (tab: 'points' | 'summary' | 'stats') => void;
  viewMode: 'ribbon' | 'list';
  onViewModeChange: (mode: 'ribbon' | 'list') => void;
  hasPoints: boolean;
  isGuestView: boolean;
  showScoreGuide: boolean;
  onToggleScoreGuide: () => void;
}

const TAB_LABELS = { points: 'Pontos', summary: 'Resumo', stats: 'Estatísticas' } as const;

export function SpectatorTabsHeader({
  activeTab,
  onTabChange,
  viewMode,
  onViewModeChange,
  hasPoints,
  isGuestView,
  showScoreGuide,
  onToggleScoreGuide,
}: SpectatorTabsHeaderProps) {
  return (
    <div className="shrink-0 flex items-center justify-between gap-1 border-b border-telemetry-border/10 bg-telemetry-card px-2">
      <div className="flex">
        {(['points', 'summary', 'stats'] as const).map((tab) => {
          const isActive = activeTab === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => onTabChange(tab)}
              className={`px-3 py-2 text-[13px] font-medium font-sans tabular-nums transition-colors border-b-2 -mb-[1px] ${
                isActive
                  ? 'text-telemetry-volt border-telemetry-volt'
                  : 'text-telemetry-text-muted border-transparent hover:text-telemetry-text-primary'
              }`}
            >
              {TAB_LABELS[tab]}
            </button>
          );
        })}
      </div>
      <div className="flex items-center gap-1.5">
        {isGuestView && (
          <button
            type="button"
            onClick={onToggleScoreGuide}
            aria-pressed={showScoreGuide}
            aria-label="Como ler o placar"
            title="Como ler o placar"
            className={`!min-h-0 inline-flex h-6 w-6 items-center justify-center rounded-full border text-[11px] font-bold transition-colors ${
              showScoreGuide
                ? 'border-telemetry-volt bg-telemetry-volt text-telemetry-base'
                : 'border-telemetry-border/30 text-telemetry-text-muted hover:text-telemetry-text-primary'
            }`}
          >
            ?
          </button>
        )}
        {activeTab === 'points' && hasPoints && (
          <SpectatorPointsViewToggle viewMode={viewMode} onChange={onViewModeChange} />
        )}
      </div>
    </div>
  );
}
