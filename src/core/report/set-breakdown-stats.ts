import type { TimelinePoint, TennisFormat } from '@/core/scoring/types';
import type { SetBreakdown } from './types';
import { computeCompletedGames } from './serve-return-stats';
import { computeMatchDurations } from './report-duration.logic';
import { getInitialGames } from '@/core/scoring/format-rules';
import { isMatchTiebreakSet } from '@/core/scoring/set-completion-rules.logic';
import {
  isRallyWinnerPoint,
  isDoubleFaultPoint,
  isForcedErrorPoint,
  isUnforcedErrorPoint,
} from '@/core/scoring/game-error-classify.logic';

function initSetBreakdown(setNumber: number): SetBreakdown {
  return {
    setNumber, totalPoints: 0, p1Points: 0, p2Points: 0, p1Games: 0, p2Games: 0,
    isTiebreak: false, isMatchTiebreak: false, p1Aces: 0, p2Aces: 0,
    p1DoubleFaults: 0, p2DoubleFaults: 0,
    p1Winners: 0, p2Winners: 0, p1Errors: 0, p2Errors: 0,
    p1ForcedErrors: 0, p2ForcedErrors: 0, p1UnforcedErrors: 0, p2UnforcedErrors: 0,
  };
}

function incrementDoubleFault(entry: SetBreakdown, server: TimelinePoint['server']): void {
  if (server === 'player1') { entry.p1Errors++; entry.p1DoubleFaults = (entry.p1DoubleFaults ?? 0) + 1; }
  else if (server === 'player2') { entry.p2Errors++; entry.p2DoubleFaults = (entry.p2DoubleFaults ?? 0) + 1; }
}

function updateWinnerAndErrorStats(entry: SetBreakdown, p: TimelinePoint): void {
  if (isRallyWinnerPoint(p)) {
    if (p.winner === 'PLAYER_1') entry.p1Winners++;
    else entry.p2Winners++;
    return;
  }
  if (isDoubleFaultPoint(p)) {
    incrementDoubleFault(entry, p.server);
    return;
  }
  if (isForcedErrorPoint(p)) {
    if (p.winner === 'PLAYER_2') { entry.p1Errors++; entry.p1ForcedErrors = (entry.p1ForcedErrors ?? 0) + 1; }
    else { entry.p2Errors++; entry.p2ForcedErrors = (entry.p2ForcedErrors ?? 0) + 1; }
    return;
  }
  if (isUnforcedErrorPoint(p)) {
    if (p.winner === 'PLAYER_2') { entry.p1Errors++; entry.p1UnforcedErrors = (entry.p1UnforcedErrors ?? 0) + 1; }
    else { entry.p2Errors++; entry.p2UnforcedErrors = (entry.p2UnforcedErrors ?? 0) + 1; }
  }
}

function updateSetPointStats(entry: SetBreakdown, p: TimelinePoint): void {
  entry.totalPoints++;
  if (p.winner === 'PLAYER_1') entry.p1Points++;
  else entry.p2Points++;
  if (p.isTiebreak) {
    entry.isTiebreak = true;
    if (p.winner === 'PLAYER_1') entry.tiebreakP1 = (entry.tiebreakP1 || 0) + 1;
    else entry.tiebreakP2 = (entry.tiebreakP2 || 0) + 1;
  }
  if (p.type === 'ACE') {
    if (p.server === 'player1') entry.p1Aces++;
    else if (p.server === 'player2') entry.p2Aces++;
  }
  updateWinnerAndErrorStats(entry, p);
}

export function computeSetBreakdown(points: TimelinePoint[], format?: TennisFormat): SetBreakdown[] {
  const setMap = new Map<number, SetBreakdown>();
  for (const p of points) {
    if (!setMap.has(p.setNumber)) setMap.set(p.setNumber, initSetBreakdown(p.setNumber));
    updateSetPointStats(setMap.get(p.setNumber)!, p);
  }
  for (const g of computeCompletedGames(points)) {
    const entry = setMap.get(g.setNumber);
    if (entry) {
      if (g.winner === 'PLAYER_1') entry.p1Games++;
      else entry.p2Games++;
    }
  }
  const initialOffset = format ? getInitialGames(format) : 0;
  const sets = Array.from(setMap.values());
  const durations = computeMatchDurations(points);
  for (const set of sets) {
    const isMtb = Boolean(format && isMatchTiebreakSet(format, set.setNumber));
    set.isMatchTiebreak = isMtb;
    if (initialOffset > 0 && format && !isMtb) {
      set.p1Games += initialOffset;
      set.p2Games += initialOffset;
    }
    const sStat = durations.setDurations.find(d => d.setNumber === set.setNumber);
    if (sStat) { set.duration = sStat.totalMinutes; set.effectiveDuration = sStat.effectiveMinutes; }
  }
  return sets;
}
