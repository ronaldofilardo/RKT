'use client';

import type { HeatmapServeSideFilterValue } from '@/core/report/heatmap-filter.logic';
import type { HeatmapSpot } from '@/core/report/heatmap-stats.logic';

interface HeatmapServeSideFilterProps {
  playerName: string;
  spots: HeatmapSpot[];
  value: HeatmapServeSideFilterValue;
  onChange: (next: HeatmapServeSideFilterValue) => void;
}

const chipBase = 'rounded-lg border px-2 py-1 text-xs font-semibold transition-colors cursor-pointer';
const chipIdle = 'border-telemetry-border/10 bg-white/[0.04] text-telemetry-text-muted hover:text-telemetry-text-primary';
const chipActive = 'border-telemetry-volt bg-telemetry-volt/15 text-telemetry-volt';

/** Chips Iguais / Vantagem exibidos somente quando o filtro de desfecho é de saque. */
export function HeatmapServeSideFilter({ playerName, spots, value, onChange }: HeatmapServeSideFilterProps) {
  const deuce = spots.filter((s) => s.courtSide === 'deuce').length;
  const ad = spots.filter((s) => s.courtSide === 'ad').length;

  const opts: { key: HeatmapServeSideFilterValue; label: string; count: number }[] = [
    { key: 'all', label: 'Todos os lados', count: spots.length },
    { key: 'deuce', label: 'Iguais', count: deuce },
    { key: 'ad', label: 'Vantagem', count: ad },
  ];

  return (
    <div className="flex flex-wrap gap-1.5" role="group" aria-label={`Lado do saque — ${playerName}`}>
      {opts.map((opt) => (
        <button
          key={opt.key}
          type="button"
          aria-pressed={value === opt.key}
          onClick={() => onChange(opt.key)}
          className={`${chipBase} ${value === opt.key ? chipActive : chipIdle}`}
        >
          {opt.label} ({opt.count})
        </button>
      ))}
    </div>
  );
}
