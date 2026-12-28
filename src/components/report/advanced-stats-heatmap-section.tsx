'use client';

import { usePlayerColors } from '@/components/ui/player-color.context';
import type { ReportData } from '@/app/match/[id]/report/report.types';
import { Section, type AdvancedStatsSectionProps } from './advanced-stats-primitives';
import { HeatmapPlayerCard } from './heatmap-player-card';

interface HeatmapSectionProps extends AdvancedStatsSectionProps {
  report?: ReportData;
}

/** Seção do heatmap de piques — duas quadras independentes por atleta (visível com ≥3 piques). */
export function HeatmapSection({ stats, player1Name, player2Name, report }: HeatmapSectionProps) {
  const hm = stats.heatmap;
  const colors = usePlayerColors();
  if (!hm?.visible) return null;

  return (
    <Section title="Quique da Bola — Heatmap">
      <p className="text-xs text-telemetry-text-muted mb-3">
        Onde a bola pousou nos pontos anotados — {hm.total} quique{hm.total > 1 ? 's' : ''} marcado
        {hm.total > 1 ? 's' : ''} (por autor do golpe ou erro).
      </p>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <HeatmapPlayerCard
          playerName={player1Name}
          colorClass={colors.p1}
          spots={hm.player1}
          courtType={report?.courtType}
        />
        <HeatmapPlayerCard
          playerName={player2Name}
          colorClass={colors.p2}
          spots={hm.player2}
          courtType={report?.courtType}
        />
      </div>
      <p className="mt-3 text-[10px] text-telemetry-text-muted">
        Círculo (borda volt) = quadra alvo (adversária) · Losango (borda âmbar) = própria quadra (ex.: rede).
      </p>
    </Section>
  );
}
