'use client';

import { useMemo, useState } from 'react';
import {
  EMPTY_HEATMAP_FILTER,
  filterHeatmapSpots,
  hasActiveHeatmapFilter,
  type HeatmapFilter,
} from '@/core/report/heatmap-filter.logic';
import type { HeatmapSpot } from '@/core/report/heatmap-stats.logic';
import { CourtHeatmap } from './CourtHeatmap';
import { HeatmapPlayerFilters } from './heatmap-player-filters';

interface HeatmapPlayerCardProps {
  playerName: string;
  colorClass: string;
  spots: HeatmapSpot[];
  courtType?: string | null;
}

/** Card individual com filtros táticos e heatmap da quadra para um jogador. */
export function HeatmapPlayerCard({ playerName, colorClass, spots, courtType }: HeatmapPlayerCardProps) {
  const [filter, setFilter] = useState<HeatmapFilter>(EMPTY_HEATMAP_FILTER);
  const filtered = useMemo(() => filterHeatmapSpots(spots, filter), [spots, filter]);
  const isFiltered = hasActiveHeatmapFilter(filter);
  const countLabel = isFiltered ? `${filtered.length} / ${spots.length}` : `${spots.length}`;

  return (
    <div className="rounded-xl border border-telemetry-border/10 bg-white/[0.02] p-3 flex flex-col items-center gap-3">
      <div className="w-full flex items-center justify-between gap-2 border-b border-telemetry-border/5 pb-1.5">
        <span className={`text-xs font-bold ${colorClass}`}>{playerName}</span>
        <span className="text-xs tabular-nums text-telemetry-text-muted">
          {countLabel} quique{spots.length === 1 ? '' : 's'}
        </span>
      </div>
      <HeatmapPlayerFilters
        playerName={playerName}
        spots={spots}
        filter={filter}
        onChange={setFilter}
        onClear={() => setFilter(EMPTY_HEATMAP_FILTER)}
      />
      <CourtHeatmap spots={filtered} courtType={courtType} label={playerName} />
    </div>
  );
}
