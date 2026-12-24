import type { TimelinePoint, TennisFormat } from '@/core/scoring/types';
import type { ReportSummary } from '@/core/report/report-types';
import { getInitialGames } from '@/core/scoring/format-rules';
import { isMatchTiebreakSet } from '@/core/scoring/set-completion-rules.logic';
import { computeCompletedGames } from '@/core/report/serve-return-stats';

type SetEntry = { p1: number; p2: number; isTiebreak: boolean; p1Points: number; p2Points: number };

export function aggregateSummarySets(
  completedPoints: TimelinePoint[],
  format?: TennisFormat,
): ReportSummary['sets'] {
  const map = new Map<number, SetEntry>();
  for (const p of completedPoints) {
    const entry = map.get(p.setNumber) ?? { p1: 0, p2: 0, isTiebreak: false, p1Points: 0, p2Points: 0 };
    if (p.isTiebreak) entry.isTiebreak = true;
    if (p.winner === 'PLAYER_1') entry.p1Points++;
    else if (p.winner === 'PLAYER_2') entry.p2Points++;
    map.set(p.setNumber, entry);
  }
  for (const g of computeCompletedGames(completedPoints)) {
    const entry = map.get(g.setNumber);
    if (!entry) continue;
    if (g.winner === 'PLAYER_1') entry.p1++;
    else entry.p2++;
  }
  const initialOffset = format ? getInitialGames(format) : 0;
  return Array.from(map.entries()).map(([setNumber, v]) => {
    if (v.isTiebreak && v.p1 === 0 && v.p2 === 0 && (v.p1Points > 0 || v.p2Points > 0)) {
      return { player1: v.p1Points > v.p2Points ? 1 : 0, player2: v.p2Points > v.p1Points ? 1 : 0, isTiebreak: true };
    }
    const offset = initialOffset > 0 && format && !isMatchTiebreakSet(format, setNumber) ? initialOffset : 0;
    return { player1: v.p1 + offset, player2: v.p2 + offset, isTiebreak: v.isTiebreak };
  });
}
