'use client';

import { useMemo } from 'react';
import { Section, type AdvancedStatsSectionProps } from './advanced-stats-primitives';
import { usePlayerColors } from '@/components/ui/player-color.context';
import { computeAxes, tailwindClassToHex } from './advanced-stats-radar-axes';
import { buildRadarScoreBarRows } from './radar-axes-builder.logic';
import { RadarSVG } from './advanced-stats-radar-svg';
import { ScoreBar } from './advanced-stats-radar-score-bar';

function PlayerLegendPill({ name, hex }: { name: string; hex: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-telemetry-card/70 dark:bg-white/5 border border-telemetry-border/15 dark:border-white/10 min-w-0">
      <span className="inline-block w-2.5 h-2.5 rounded-full shrink-0" style={{ background: hex }} aria-hidden="true" />
      <span className="font-semibold truncate max-w-[180px] sm:max-w-[220px]" style={{ color: hex }} title={name}>
        {name}
      </span>
    </span>
  );
}

export function PerformanceRadarSection({ stats, player1Name, player2Name }: AdvancedStatsSectionProps) {
  const axes = useMemo(() => computeAxes(stats), [stats]);
  const barRows = useMemo(() => buildRadarScoreBarRows(stats), [stats]);
  const { serve } = stats;
  const colors = usePlayerColors();

  const p1Hex = tailwindClassToHex(colors.p1);
  const p2Hex = tailwindClassToHex(colors.p2);

  const hasData = serve.player1.totalPoints > 0 || serve.player2.totalPoints > 0;
  if (!hasData) return null;

  const legend = (
    <div className="flex flex-wrap items-center gap-2 text-xs">
      <PlayerLegendPill name={player1Name} hex={p1Hex} />
      <PlayerLegendPill name={player2Name} hex={p2Hex} />
    </div>
  );

  return (
    <Section title="Radar de Desempenho" headerRight={legend}>
      <div
        data-testid="radar-layout-grid"
        className="grid grid-cols-1 lg:grid-cols-[minmax(320px,380px)_1fr] lg:items-center gap-6 lg:gap-8 pt-1"
      >
        <div className="flex items-center justify-center w-full px-6 sm:px-8 py-2">
          <RadarSVG axes={axes} p1Hex={p1Hex} p2Hex={p2Hex} />
        </div>

        <div className="flex flex-col gap-2.5 border-t border-telemetry-border/15 dark:border-white/10 pt-4 lg:border-t-0 lg:pt-0 lg:border-l lg:border-telemetry-border/15 lg:dark:border-white/10 lg:pl-8">
          {barRows.map((row) => (
            <ScoreBar
              key={row.label}
              label={row.label}
              p1Value={row.p1Value}
              p2Value={row.p2Value}
              p1Hex={p1Hex}
              p2Hex={p2Hex}
              format={row.format}
            />
          ))}
        </div>
      </div>
    </Section>
  );
}
