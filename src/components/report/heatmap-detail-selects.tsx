'use client';

import { useId } from 'react';
import {
  hasActiveHeatmapFilter,
  type AvailableHeatmapDetails,
  type HeatmapFilter,
} from '@/core/report/heatmap-filter.logic';
import { DETAIL_FIELDS, labelFor } from './heatmap-filter-labels';

interface HeatmapDetailSelectsProps {
  playerName: string;
  details: AvailableHeatmapDetails;
  filter: HeatmapFilter;
  onChange: (next: HeatmapFilter) => void;
  onClear: () => void;
}

/** Selects de detalhes do golpe com ids/names únicos por instância de atleta. */
export function HeatmapDetailSelects({
  playerName,
  details,
  filter,
  onChange,
  onClear,
}: HeatmapDetailSelectsProps) {
  const uid = useId();
  const active = hasActiveHeatmapFilter(filter);

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {DETAIL_FIELDS.map(({ key, title, labels }) => {
        const options = details[key];
        if (options.length === 0) return null;
        return (
          <select
            key={key}
            id={`${uid}-${key}`}
            name={`heatmap-${uid}-${key}`}
            aria-label={`Filtrar ${title} de ${playerName}`}
            value={filter[key] ?? ''}
            onChange={(e) => onChange({ ...filter, [key]: e.target.value || null })}
            className="rounded-lg border border-telemetry-border/60 dark:border-telemetry-border/15 bg-telemetry-card px-2 py-1 text-xs text-telemetry-text-primary cursor-pointer"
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
          type="button"
          onClick={onClear}
          className="rounded-lg border border-telemetry-alert/40 px-2 py-1 text-xs font-semibold text-telemetry-alert hover:bg-telemetry-alert/10 cursor-pointer"
        >
          Limpar
        </button>
      )}
    </div>
  );
}
