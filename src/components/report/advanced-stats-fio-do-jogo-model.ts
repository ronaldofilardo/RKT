import { useMemo, useState } from 'react';
import type { TimelinePoint } from '@/core/scoring/types';
import type { PremiumVisualProps } from './advanced-stats-premium-shared';
import { extractChronologicalRuns, type ChronoRun } from './advanced-stats-fio-do-jogo-runs';
import { buildFallbackRuns, computeDominanceMetrics } from './advanced-stats-fio-do-jogo-metrics';

// Estado + memos de Momentum & Score Runs (separado do JSX para respeitar o limite R-03)
export function useFioDoJogoModel({ stats, report }: PremiumVisualProps) {
  const [selectedSetFilter, setSelectedSetFilter] = useState<number | 'ALL'>('ALL');
  const [inspectedPoint, setInspectedPoint] = useState<TimelinePoint | null>(null);

  const points = useMemo(() => report?.timelinePoints ?? [], [report?.timelinePoints]);

  // Extrair runs cronológicos a partir de points (fallback: stats.momentum)
  const allChronologicalRuns = useMemo<ChronoRun[]>(() => {
    if (points.length > 0) return extractChronologicalRuns(points);
    return buildFallbackRuns(stats);
  }, [points, stats]);

  // Sets presentes nos pontos
  const availableSets = useMemo(() => {
    const s = new Set<number>();
    points.forEach((p) => s.add(p.setNumber));
    if (s.size === 0 && stats.setBreakdown) {
      stats.setBreakdown.forEach((sb) => s.add(sb.setNumber));
    }
    return Array.from(s).sort();
  }, [points, stats.setBreakdown]);

  const dominanceMetrics = useMemo(
    () => computeDominanceMetrics(allChronologicalRuns, stats),
    [allChronologicalRuns, stats],
  );

  // Pontos filtrados para a fita ponto-a-ponto
  const ribbonPoints = useMemo(() => {
    if (selectedSetFilter === 'ALL') return points;
    return points.filter((p) => p.setNumber === selectedSetFilter);
  }, [points, selectedSetFilter]);

  return {
    selectedSetFilter,
    setSelectedSetFilter,
    inspectedPoint,
    setInspectedPoint,
    availableSets,
    dominanceMetrics,
    ribbonPoints,
  };
}
