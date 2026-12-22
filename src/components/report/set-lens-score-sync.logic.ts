import type { SetBreakdown } from '@/core/report/compute-stats';
import type { ScoreboardScoreState, ScoreboardSet } from '@/components/scoring/scoreboard-card.types';
import type { TennisFormat } from '@/core/scoring/types';
import { isMatchTiebreakSet } from '@/core/scoring/set-completion-rules.logic';

function createEmptySetBreakdown(setNumber: number): SetBreakdown {
  return {
    setNumber, totalPoints: 0, p1Points: 0, p2Points: 0, p1Games: 0, p2Games: 0,
    isTiebreak: false, isMatchTiebreak: false, p1Aces: 0, p2Aces: 0,
    p1DoubleFaults: 0, p2DoubleFaults: 0,
    p1Winners: 0, p2Winners: 0, p1Errors: 0, p2Errors: 0,
    p1ForcedErrors: 0, p2ForcedErrors: 0, p1UnforcedErrors: 0, p2UnforcedErrors: 0,
  };
}

function mergeSetWithScoreSet(
  setNumber: number,
  scoreSet: ScoreboardSet,
  existing: SetBreakdown | undefined,
  format?: TennisFormat,
): SetBreakdown {
  const base = existing ?? createEmptySetBreakdown(setNumber);
  const isMtb = Boolean(format && isMatchTiebreakSet(format, setNumber));
  const hasTb = Boolean(scoreSet.isTiebreak || scoreSet.tiebreakScore || existing?.isTiebreak);

  return {
    ...base,
    setNumber,
    p1Games: scoreSet.player1,
    p2Games: scoreSet.player2,
    isTiebreak: hasTb,
    isMatchTiebreak: isMtb,
    tiebreakP1: scoreSet.tiebreakScore?.player1 ?? existing?.tiebreakP1,
    tiebreakP2: scoreSet.tiebreakScore?.player2 ?? existing?.tiebreakP2,
  };
}

export function reconcileSetBreakdownWithScoreState(
  setBreakdown: SetBreakdown[] | undefined,
  scoreState: ScoreboardScoreState | null,
  format?: TennisFormat,
): SetBreakdown[] {
  if (!scoreState?.sets || scoreState.sets.length === 0) {
    return setBreakdown && setBreakdown.length > 0 ? setBreakdown : [createEmptySetBreakdown(1)];
  }

  const bySetNumber = new Map<number, SetBreakdown>((setBreakdown ?? []).map((entry) => [entry.setNumber, entry]));
  scoreState.sets.forEach((scoreSet, idx) => {
    const setNumber = idx + 1;
    bySetNumber.set(setNumber, mergeSetWithScoreSet(setNumber, scoreSet, bySetNumber.get(setNumber), format));
  });

  return Array.from(bySetNumber.values()).sort((a, b) => a.setNumber - b.setNumber);
}
