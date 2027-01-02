'use client';

import type { HeatmapScopeFilterValue } from '@/core/report/heatmap-filter.logic';
import type { CourtScope } from '@/core/report/court-zone-scope.logic';

interface HeatmapScopeFilterProps {
  playerName: string;
  total: number;
  counts: Record<CourtScope, number>;
  value: HeatmapScopeFilterValue;
  onChange: (next: HeatmapScopeFilterValue) => void;
}

const chipBase = 'rounded-lg border px-2 py-1 text-xs font-semibold transition-colors cursor-pointer';
const chipIdle = 'border-telemetry-border/10 bg-white/[0.04] text-telemetry-text-muted hover:text-telemetry-text-primary';
const chipActive = 'border-telemetry-volt bg-telemetry-volt/15 text-telemetry-volt';

/** Filtro de escopo espacial do quique: quadra alvo (adversária) vs própria quadra. */
export function HeatmapScopeFilter({
  playerName,
  total,
  counts,
  value,
  onChange,
}: HeatmapScopeFilterProps) {
  const options: Array<{ key: HeatmapScopeFilterValue; label: string }> = [
    { key: 'all', label: `Ambos (${total})` },
    { key: 'target', label: `Quadra alvo (${counts.target})` },
    { key: 'own', label: `Própria quadra (${counts.own})` },
  ];

  return (
    <div className="flex flex-wrap gap-1.5" role="group" aria-label={`Lado do quique — ${playerName}`}>
      {options.map((opt) => (
        <button
          key={opt.key}
          type="button"
          aria-pressed={value === opt.key}
          onClick={() => onChange(opt.key)}
          className={`${chipBase} ${value === opt.key ? chipActive : chipIdle}`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
