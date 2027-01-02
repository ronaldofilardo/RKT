'use client';

import {
  countByCourtScope,
  countByPointType,
  extractAvailableDetails,
  isServeHeatmapPointType,
  sortPointTypesByCount,
  type HeatmapFilter,
} from '@/core/report/heatmap-filter.logic';
import type { HeatmapSpot } from '@/core/report/heatmap-stats.logic';
import { labelFor, POINT_TYPE_LABELS } from './heatmap-filter-labels';
import { HeatmapDetailSelects } from './heatmap-detail-selects';
import { HeatmapScopeFilter } from './heatmap-scope-filter';
import { HeatmapServeSideFilter } from './heatmap-serve-side-filter';

interface HeatmapPlayerFiltersProps {
  playerName: string;
  spots: HeatmapSpot[];
  filter: HeatmapFilter;
  onChange: (next: HeatmapFilter) => void;
  onClear: () => void;
}

const chipBase = 'rounded-lg border px-2 py-1 text-xs font-semibold transition-colors cursor-pointer';
const chipIdle = 'border-telemetry-border/10 bg-white/[0.04] text-telemetry-text-muted hover:text-telemetry-text-primary';
const chipActive = 'border-telemetry-volt bg-telemetry-volt/15 text-telemetry-volt';

/** Filtros independentes de "Como terminou", lado da quadra, lado do saque e "Detalhes" para um atleta. */
export function HeatmapPlayerFilters({ playerName, spots, filter, onChange, onClear }: HeatmapPlayerFiltersProps) {
  if (spots.length === 0) return null;
  const counts = countByPointType(spots);
  const sortedTypes = sortPointTypesByCount(counts, (key) => labelFor(POINT_TYPE_LABELS, key));
  const scopeCounts = countByCourtScope(spots);
  const details = extractAvailableDetails(spots);
  const showServeSide = isServeHeatmapPointType(filter.pointType);
  const serveTypeSpots = showServeSide ? spots.filter((s) => s.pointType === filter.pointType) : [];

  const selectPointType = (nextType: string | null) => {
    const keepServeSide = isServeHeatmapPointType(nextType) ? filter.serveCourtSide : 'all';
    onChange({ ...filter, pointType: nextType, serveCourtSide: keepServeSide });
  };

  return (
    <div className="w-full flex flex-col gap-2">
      <div className="flex flex-wrap gap-1.5" role="group" aria-label={`Como terminou o ponto — ${playerName}`}>
        <button
          type="button" aria-pressed={filter.pointType === null}
          onClick={() => selectPointType(null)}
          className={`${chipBase} ${filter.pointType === null ? chipActive : chipIdle}`}
        >
          Todos ({spots.length})
        </button>
        {sortedTypes.map((type) => {
          const selected = filter.pointType === type;
          return (
            <button
              key={type} type="button" aria-pressed={selected}
              onClick={() => selectPointType(selected ? null : type)}
              className={`${chipBase} ${selected ? chipActive : chipIdle}`}
            >
              {labelFor(POINT_TYPE_LABELS, type)} ({counts[type]})
            </button>
          );
        })}
      </div>

      {showServeSide && (
        <HeatmapServeSideFilter
          playerName={playerName}
          spots={serveTypeSpots}
          value={filter.serveCourtSide}
          onChange={(serveCourtSide) => onChange({ ...filter, serveCourtSide })}
        />
      )}

      <HeatmapScopeFilter
        playerName={playerName}
        total={spots.length}
        counts={scopeCounts}
        value={filter.courtScope}
        onChange={(courtScope) => onChange({ ...filter, courtScope })}
      />

      <HeatmapDetailSelects
        playerName={playerName}
        details={details}
        filter={filter}
        onChange={onChange}
        onClear={onClear}
      />
    </div>
  );
}
