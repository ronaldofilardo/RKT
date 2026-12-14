'use client';

import type { ReportData } from '@/app/match/[id]/report/report.types';
import type { AdvancedStatsSectionProps } from './advanced-stats-primitives';
import { AdvancedStatsHeader } from './advanced-stats-header';
import { ServeSection, ReturnSection, PressureSection } from './advanced-stats-basic-sections';
import { BaselineSection } from './advanced-stats-baseline-section';
import { RallySection } from './advanced-stats-rally-section';
import { NetPassSection } from './advanced-stats-net-pass-section';
import { PointDefinitionSection } from './advanced-stats-point-def-section';
import { StrokeMatrixSection } from './advanced-stats-stroke-matrix-section';
import { DoublesPlayerBreakdownSection } from './advanced-stats-doubles-players';
import { PerformanceRadarSection } from './advanced-stats-radar';
import { SetLensSection, FioDoJogoSection } from './advanced-stats-premium-visuals';
import { HeatmapSection } from './advanced-stats-heatmap-section';

interface Props extends AdvancedStatsSectionProps {
  report?: ReportData;
}

export function AdvancedStats({ stats, player1Name, player2Name, report }: Props) {
  return (
    <div className="space-y-4">
      {report && (
        <AdvancedStatsHeader
          report={report}
          stats={stats}
          player1Name={player1Name}
          player2Name={player2Name}
        />
      )}
      <PerformanceRadarSection stats={stats} player1Name={player1Name} player2Name={player2Name} />
      <SetLensSection stats={stats} player1Name={player1Name} player2Name={player2Name} report={report} />
      <FioDoJogoSection stats={stats} player1Name={player1Name} player2Name={player2Name} report={report} />
      <HeatmapSection stats={stats} player1Name={player1Name} player2Name={player2Name} report={report} />
      <ServeSection stats={stats} player1Name={player1Name} player2Name={player2Name} />
      <ReturnSection stats={stats} player1Name={player1Name} player2Name={player2Name} />
      <BaselineSection stats={stats} player1Name={player1Name} player2Name={player2Name} />
      <RallySection stats={stats} player1Name={player1Name} player2Name={player2Name} />
      <NetPassSection stats={stats} player1Name={player1Name} player2Name={player2Name} />
      <PressureSection stats={stats} player1Name={player1Name} player2Name={player2Name} />
      <PointDefinitionSection stats={stats} player1Name={player1Name} player2Name={player2Name} />
      <StrokeMatrixSection stats={stats} player1Name={player1Name} player2Name={player2Name} />
      {report?.matchType === 'DOUBLES' && <DoublesPlayerBreakdownSection report={report} />}
    </div>
  );
}
