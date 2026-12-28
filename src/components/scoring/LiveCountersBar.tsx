'use client';

import React, { useState } from 'react';
import type { LiveMatchCounters } from '@/core/scoring/live-tactical-insights';
import { LiveCountersGrid } from './live-counters-grid';

interface LiveCountersBarProps {
  counters: LiveMatchCounters;
  player1Name: string;
  player2Name: string;
  completedSetsCount?: number;
  onOpenSetSummary?: () => void;
  p1IsServing?: boolean;
  p2IsServing?: boolean;
}

export function hasAnyLiveCounters(counters?: LiveMatchCounters | null): boolean {
  if (!counters) return false;
  return Boolean(
    counters.aces.p1 > 0 || counters.aces.p2 > 0 ||
    counters.doubleFaults.p1 > 0 || counters.doubleFaults.p2 > 0 ||
    counters.breakPoints.p1.total > 0 || counters.breakPoints.p2.total > 0 ||
    counters.forcedErrors.p1 > 0 || counters.forcedErrors.p2 > 0 ||
    counters.unforcedErrors.p1 > 0 || counters.unforcedErrors.p2 > 0
  );
}

export function LiveCountersBar({
  counters, player1Name, player2Name, completedSetsCount = 0, onOpenSetSummary, p1IsServing, p2IsServing,
}: LiveCountersBarProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const p1Short = player1Name.split(' ')[0] || 'J1';
  const p2Short = player2Name.split(' ')[0] || 'J2';

  if (!hasAnyLiveCounters(counters)) return null;

  return (
    <div
      data-testid="live-counters-bar"
      className="bg-telemetry-card/90 backdrop-blur-sm border border-telemetry-border/15 rounded-xl px-2.5 py-1 shadow-sm text-xs select-none transition-colors relative z-10 antialiased"
    >
      <div className="flex items-center justify-between gap-1.5 min-h-[32px]">
        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          aria-expanded={isExpanded}
          aria-label={isExpanded ? 'Recolher estatísticas ao vivo' : 'Expandir estatísticas ao vivo'}
          className="flex items-center gap-1.5 text-[11px] font-bold text-telemetry-text-primary hover:text-telemetry-volt transition-colors min-h-[32px] cursor-pointer"
        >
          <span className="text-telemetry-volt" aria-hidden="true">⚡</span>
          <span>Estatísticas ao Vivo</span>
        </button>

        <div className="flex items-center gap-1.5 flex-shrink-0">
          {completedSetsCount > 0 && onOpenSetSummary && (
            <button
              type="button"
              onClick={onOpenSetSummary}
              className="text-[10px] bg-telemetry-volt/15 border border-telemetry-volt/40 text-telemetry-volt font-bold px-2.5 py-0.5 rounded-full hover:bg-telemetry-volt/25 transition-colors flex items-center gap-1 min-h-[32px] cursor-pointer"
              title="Ver análise gráfica detalhada dos sets finalizados"
            >
              <span aria-hidden="true">📊</span>
              <span>Análise do Set</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            aria-expanded={isExpanded}
            aria-label={isExpanded ? 'Recolher estatísticas' : 'Expandir estatísticas'}
            className="w-8 h-8 rounded-md flex items-center justify-center text-telemetry-text-muted hover:text-telemetry-text-primary hover:bg-telemetry-elevated transition-colors cursor-pointer"
          >
            <svg className={`w-3.5 h-3.5 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>
      </div>
      {isExpanded && (
        <LiveCountersGrid counters={counters} p1Short={p1Short} p2Short={p2Short} p1IsServing={p1IsServing} p2IsServing={p2IsServing} />
      )}
    </div>
  );
}
