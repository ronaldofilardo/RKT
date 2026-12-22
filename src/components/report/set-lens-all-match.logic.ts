import type { AdvancedMatchStats, SetBreakdown } from '@/core/report/compute-stats';

export type SetLensSelection = 'ALL' | number;

function sumBy(items: SetBreakdown[], pick: (s: SetBreakdown) => number): number {
  return items.reduce((acc, item) => acc + pick(item), 0);
}

/** Agrega os parciais por set em um breakdown consolidado da partida inteira. */
export function aggregateMatchBreakdown(
  sets: SetBreakdown[],
  _stats?: AdvancedMatchStats,
): SetBreakdown {
  const regularSets = sets.filter((s) => !s.isMatchTiebreak);
  const p1Points = sumBy(sets, (s) => s.p1Points);
  const p2Points = sumBy(sets, (s) => s.p2Points);
  const hasDuration = sets.some((s) => s.duration != null);

  return {
    setNumber: 0,
    totalPoints: p1Points + p2Points,
    p1Points,
    p2Points,
    p1Games: sumBy(regularSets, (s) => s.p1Games),
    p2Games: sumBy(regularSets, (s) => s.p2Games),
    isTiebreak: false,
    isMatchTiebreak: false,
    duration: hasDuration ? sumBy(sets, (s) => s.duration ?? 0) : undefined,
    p1Aces: sumBy(sets, (s) => s.p1Aces),
    p2Aces: sumBy(sets, (s) => s.p2Aces),
    p1DoubleFaults: sumBy(sets, (s) => s.p1DoubleFaults ?? 0),
    p2DoubleFaults: sumBy(sets, (s) => s.p2DoubleFaults ?? 0),
    p1Winners: sumBy(sets, (s) => s.p1Winners),
    p2Winners: sumBy(sets, (s) => s.p2Winners),
    p1Errors: sumBy(sets, (s) => s.p1Errors),
    p2Errors: sumBy(sets, (s) => s.p2Errors),
    p1UnforcedErrors: sumBy(sets, (s) => s.p1UnforcedErrors ?? 0),
    p2UnforcedErrors: sumBy(sets, (s) => s.p2UnforcedErrors ?? 0),
    p1ForcedErrors: sumBy(sets, (s) => s.p1ForcedErrors ?? 0),
    p2ForcedErrors: sumBy(sets, (s) => s.p2ForcedErrors ?? 0),
  };
}
