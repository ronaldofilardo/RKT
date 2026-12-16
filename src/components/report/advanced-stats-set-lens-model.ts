import { useMemo, useState } from 'react';
import { computeAdvancedStats } from '@/core/report/compute-stats';
import { computeSetRadarAxes } from './advanced-stats-set-lens-axes';
import { computeSetRadarAxesFromBreakdown, computeSetWinnerInfo } from './advanced-stats-set-lens-breakdown';
import { buildComparativeBars } from './advanced-stats-set-lens-bars';
import { parseReportScoreState } from './report-scoreboard.logic';
import { reconcileSetBreakdownWithScoreState } from './set-lens-score-sync.logic';
import type { PremiumVisualProps } from './advanced-stats-premium-shared';

// Estado + memos do Set Lens (separado do JSX para respeitar o limite R-03)
export function useSetLensModel({ stats, player1Name, player2Name, report }: PremiumVisualProps, p1Hex: string, p2Hex: string) {
  const parsedScoreState = useMemo(
    () => parseReportScoreState(report?.scoreState, report?.format),
    [report?.scoreState, report?.format],
  );

  // Reconciliar sets disponíveis com o placar oficial persistido (ex.: sets editados sem pontos)
  const sets = useMemo(
    () => reconcileSetBreakdownWithScoreState(stats.setBreakdown, parsedScoreState, report?.format),
    [stats.setBreakdown, parsedScoreState, report?.format],
  );

  const [selectedSet, setSelectedSet] = useState<number>(() => sets[0]?.setNumber ?? 1);

  // Set Breakdown do set selecionado (com fallback determinístico caso sets mude)
  const currentSetBreakdown = useMemo(() => {
    return sets.find((s) => s.setNumber === selectedSet) || sets[0];
  }, [sets, selectedSet]);

  const effectiveSelectedSet = currentSetBreakdown.setNumber;

  // Se houver timelinePoints no report, calcular stats ricas específicas deste set
  const currentSetFullStats = useMemo(() => {
    if (!report?.timelinePoints || report.timelinePoints.length === 0) return null;
    const setPoints = report.timelinePoints.filter((p) => p.setNumber === effectiveSelectedSet);
    if (setPoints.length === 0) return null;
    try {
      return computeAdvancedStats(setPoints, report.format);
    } catch {
      return null;
    }
  }, [report, effectiveSelectedSet]);

  // Eixos do radar para o set ativo
  const radarAxes = useMemo(() => {
    if (currentSetFullStats) {
      return computeSetRadarAxes(currentSetFullStats);
    }
    return computeSetRadarAxesFromBreakdown(currentSetBreakdown);
  }, [currentSetFullStats, currentSetBreakdown]);

  // Identificação do vencedor do set
  const setWinnerInfo = useMemo(
    () => computeSetWinnerInfo(currentSetBreakdown, player1Name, player2Name, p1Hex, p2Hex),
    [currentSetBreakdown, player1Name, player2Name, p1Hex, p2Hex],
  );

  // Dados para as barras comparativas
  const compBars = useMemo(
    () => buildComparativeBars(currentSetBreakdown, currentSetFullStats),
    [currentSetBreakdown, currentSetFullStats],
  );

  return {
    sets,
    selectedSet: effectiveSelectedSet,
    setSelectedSet,
    currentSetBreakdown,
    radarAxes,
    setWinnerInfo,
    compBars,
  };
}
