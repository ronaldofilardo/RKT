'use client';

import {
  countByCourtScope,
  countByPointType,
  extractAvailableDetails,
  hasActiveHeatmapFilter,
  type HeatmapFilter,
} from '@/core/report/heatmap-filter.logic';
import type { HeatmapSpot } from '@/core/report/heatmap-stats.logic';
import { DETAIL_FIELDS, labelFor, POINT_TYPE_LABELS } from './heatmap-filter-labels';
import { HeatmapScopeFilter } from './heatmap-scope-filter';

interface HeatmapPlayerFiltersProps {
  playerName: string;
  spots: HeatmapSpot[];
  filter: HeatmapFilter;
  onChange: (next: HeatmapFilter) => void;
  onClear: () => void;
}

const chipBase = 'rounded-lg border px-2 py-1 text-[11px] font-semibold transition-colors cursor-pointer';
const chipIdle = 'border-white/10 bg-white/[0.04] text-telemetry-text-muted hover:text-telemetry-text-primary';
const chipActive = 'border-telemetry-volt bg-telemetry-volt/15 text-telemetry-volt';

/** Filtros independentes de "Como terminou", lado da quadra e "Detalhes" para um atleta. */
export function HeatmapPlayerFilters({ playerName, spots, filter, onChange, onClear }: HeatmapPlayerFiltersProps) {
  if (spots.length === 0) return null;
  const counts = countByPointType(spots);
  const scopeCounts = countByCourtScope(spots);
  const details = extractAvailableDetails(spots);
  const active = hasActiveHeatmapFilter(filter);

  return (
    <div className="w-full flex flex-col gap-2">
      <div className="flex flex-wrap gap-1.5" role="group" aria-label={`Como terminou o ponto — ${playerName}`}>
        <button
          type="button" aria-pressed={filter.pointType === null}
          onClick={() => onChange({ ...filter, pointType: null })}
          className={`${chipBase} ${filter.pointType === null ? chipActive : chipIdle}`}
        >
          Todos ({spots.length})
        </button>
        {Object.keys(counts).map((type) => {
          const selected = filter.pointType === type;
          return (
            <button
              key={type} type="button" aria-pressed={selected}
              onClick={() => onChange({ ...filter, pointType: selected ? null : type })}
              className={`${chipBase} ${selected ? chipActive : chipIdle}`}
            >
              {labelFor(POINT_TYPE_LABELS, type)} ({counts[type]})
            </button>
          );
        })}
      </div>

      <HeatmapScopeFilter
        playerName={playerName}
        total={spots.length}
        counts={scopeCounts}
        value={filter.courtScope}
        onChange={(courtScope) => onChange({ ...filter, courtScope })}
      />

      <div className="flex flex-wrap items-center gap-1.5">
        {DETAIL_FIELDS.map(({ key, title, labels }) => {
          const options = details[key];
          if (options.length === 0) return null;
          return (
            <select
              key={key} aria-label={`Filtrar ${title} de ${playerName}`}
              value={filter[key] ?? ''}
              onChange={(e) => onChange({ ...filter, [key]: e.target.value || null })}
              className="rounded-lg border border-white/15 bg-telemetry-card px-2 py-1 text-[11px] text-telemetry-text-primary cursor-pointer"
            >
              <option value="">{title}: todos</option>
              {options.map((opt) => (
                <option key={opt} value={opt}>{labelFor(labels, opt)}</option>
              ))}
            </select>
          );
        })}
        {active && (
          <button
            type="button" onClick={onClear}
            className="rounded-lg border border-telemetry-alert/40 px-2 py-1 text-[11px] font-semibold text-telemetry-alert hover:bg-telemetry-alert/10 cursor-pointer"
          >
            Limpar
          </button>
        )}
      </div>
    </div>
  );
}
