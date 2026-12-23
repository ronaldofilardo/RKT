'use client';

import type { ReportData } from '@/app/match/[id]/report/report.types';
import { Section, type AdvancedStatsSectionProps } from './advanced-stats-primitives';
import { AdvancedStatsHeader } from './advanced-stats-header';
import { ServeSection, ReturnSection, PressureSection } from './advanced-stats-basic-sections';
import { BaselineSection } from './advanced-stats-baseline-section';
import { RallySection } from './advanced-stats-rally-section';
import { NetPassSection } from './advanced-stats-net-pass-section';
import { PointDefinitionSection } from './advanced-stats-point-def-section';
import { StrokeMatrixSection } from './advanced-stats-stroke-matrix-section';
import { DoublesPlayerBreakdownSection } from './advanced-stats-doubles-players';
import { SetLensSection, FioDoJogoSection } from './advanced-stats-premium-visuals';
import { HeatmapSection } from './advanced-stats-heatmap-section';

interface Props extends AdvancedStatsSectionProps {
  report?: ReportData;
  showHeatmapPlaceholder?: boolean;
}

export function AdvancedStats({ stats, player1Name, player2Name, report, showHeatmapPlaceholder = false }: Props) {
  const hmTotal = stats.heatmap?.total ?? 0;
  const showPlaceholder = showHeatmapPlaceholder && !stats.heatmap?.visible;

  return (
    <div className="space-y-4">
      {report && (
        <div data-tour="report-adv-header">
          <AdvancedStatsHeader report={report} stats={stats} player1Name={player1Name} player2Name={player2Name} />
        </div>
      )}
      <div data-tour="report-set-lens">
        <SetLensSection stats={stats} player1Name={player1Name} player2Name={player2Name} report={report} />
      </div>
      <div data-tour="report-fio-do-jogo">
        <FioDoJogoSection stats={stats} player1Name={player1Name} player2Name={player2Name} report={report} />
      </div>
      <div data-tour="report-heatmap">
        {showPlaceholder ? (
          <Section title="Quique da Bola — Heatmap">
            <p className="text-xs text-telemetry-text-muted">
              Esta partida ainda tem {hmTotal} quique{hmTotal === 1 ? '' : 's'} registrado{hmTotal === 1 ? '' : 's'}. Ative <strong className="text-telemetry-text-primary">📍 Quique</strong> no footer de <strong className="text-telemetry-text-primary">/scoring</strong> e marque pelo menos <strong className="text-telemetry-text-primary">3 quiques</strong> para liberar o mapa de calor por atleta.
            </p>
          </Section>
        ) : (
          <HeatmapSection stats={stats} player1Name={player1Name} player2Name={player2Name} report={report} />
        )}
      </div>
      <ServeSection stats={stats} player1Name={player1Name} player2Name={player2Name} />
      <ReturnSection stats={stats} player1Name={player1Name} player2Name={player2Name} />
      <BaselineSection stats={stats} player1Name={player1Name} player2Name={player2Name} />
      <RallySection stats={stats} player1Name={player1Name} player2Name={player2Name} />
      <NetPassSection stats={stats} player1Name={player1Name} player2Name={player2Name} />
      <PressureSection stats={stats} player1Name={player1Name} player2Name={player2Name} />
      <PointDefinitionSection stats={stats} player1Name={player1Name} player2Name={player2Name} />
      <div data-tour="report-strokes" className="space-y-4">
        <StrokeMatrixSection stats={stats} player1Name={player1Name} player2Name={player2Name} />
        {report?.matchType === 'DOUBLES' && <DoublesPlayerBreakdownSection report={report} />}
      </div>
    </div>
  );
}
