import { useMemo, useState } from 'react';
import { computeAdvancedStats } from '@/core/report/compute-stats';
import { computeSetRadarAxes } from './advanced-stats-set-lens-axes';
import { computeSetRadarAxesFromBreakdown, computeSetWinnerInfo } from './advanced-stats-set-lens-breakdown';
import { buildComparativeBars } from './advanced-stats-set-lens-bars';
import { parseReportScoreState } from './report-scoreboard.logic';
import { reconcileSetBreakdownWithScoreState } from './set-lens-score-sync.logic';
import { aggregateMatchBreakdown, type SetLensSelection } from './set-lens-all-match.logic';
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

  const showAllTab = sets.length > 1;
  const [selectedSet, setSelectedSet] = useState<SetLensSelection>(() =>
    sets.length > 1 ? 'ALL' : (sets[0]?.setNumber ?? 1),
  );
  const isAllMatch = showAllTab && selectedSet === 'ALL';

  const activeSingleSet = useMemo(
    () => sets.find((s) => s.setNumber === selectedSet) || sets[0],
    [sets, selectedSet],
  );

  const currentSetBreakdown = useMemo(
    () => (isAllMatch ? aggregateMatchBreakdown(sets, stats) : activeSingleSet),
    [isAllMatch, sets, stats, activeSingleSet],
  );

  const effectiveSelectedSet: SetLensSelection = isAllMatch ? 'ALL' : activeSingleSet.setNumber;

  // No modo "Jogo Todo" usa stats consolidado; por set usa timelinePoints filtrado (ou stats em set único sem timeline)
  const currentSetFullStats = useMemo(() => {
    if (isAllMatch) return stats;
    if (!report?.timelinePoints || report.timelinePoints.length === 0) {
      return sets.length === 1 ? stats : null;
    }
    const setPoints = report.timelinePoints.filter((p) => p.setNumber === activeSingleSet.setNumber);
    if (setPoints.length === 0) return null;
    try {
      return computeAdvancedStats(setPoints, report.format);
    } catch {
      return null;
    }
  }, [isAllMatch, stats, report, sets.length, activeSingleSet.setNumber]);

  const radarAxes = useMemo(() => {
    if (currentSetFullStats) {
      return computeSetRadarAxes(currentSetFullStats);
    }
    return computeSetRadarAxesFromBreakdown(currentSetBreakdown);
  }, [currentSetFullStats, currentSetBreakdown]);

  const setWinnerInfo = useMemo(
    () => computeSetWinnerInfo(currentSetBreakdown, player1Name, player2Name, p1Hex, p2Hex),
    [currentSetBreakdown, player1Name, player2Name, p1Hex, p2Hex],
  );

  const compBars = useMemo(
    () => buildComparativeBars(currentSetBreakdown, currentSetFullStats),
    [currentSetBreakdown, currentSetFullStats],
  );

  return {
    sets,
    showAllTab,
    isAllMatch,
    selectedSet: effectiveSelectedSet,
    setSelectedSet,
    currentSetBreakdown,
    radarAxes,
    setWinnerInfo,
    compBars,
  };
}
