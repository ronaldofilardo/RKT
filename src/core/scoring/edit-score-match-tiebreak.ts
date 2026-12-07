import { SCORING_LIMITS, TIEBREAK } from '@/lib/constants';
import type { SetValidation } from './edit-score-domain.types';

function isMatchTiebreakScoreImpossible(p1: number, p2: number): boolean {
  const winner = Math.max(p1, p2);
  const loser = Math.min(p1, p2);
  if (loser < TIEBREAK.MIN_WIN_POINTS_MATCH - 1 && winner > TIEBREAK.MIN_WIN_POINTS_MATCH) return true;
  if (loser >= TIEBREAK.MIN_WIN_POINTS_MATCH - 1 && winner > loser + TIEBREAK.WIN_MARGIN) return true;
  return false;
}

function validateMatchTiebreakPoints(p1Points: number, p2Points: number, maxLabel: string): SetValidation {
  if (p1Points < 0 || p2Points < 0) {
    return { isValid: false, error: 'Points cannot be negative' };
  }
  if (p1Points > SCORING_LIMITS.MAX_TIEBREAK_POINTS_MATCH || p2Points > SCORING_LIMITS.MAX_TIEBREAK_POINTS_MATCH) {
    return { isValid: false, error: maxLabel };
  }
  if (isMatchTiebreakScoreImpossible(p1Points, p2Points)) {
    return { isValid: false, error: 'Placar de Match Tiebreak impossível' };
  }
  if (p1Points === 0 && p2Points === 0) {
    return { isValid: true, isPartial: true };
  }
  if (p1Points >= TIEBREAK.MIN_WIN_POINTS_MATCH && p1Points - p2Points >= TIEBREAK.WIN_MARGIN) {
    return { isValid: true, winner: 'player1' };
  }
  if (p2Points >= TIEBREAK.MIN_WIN_POINTS_MATCH && p2Points - p1Points >= TIEBREAK.WIN_MARGIN) {
    return { isValid: true, winner: 'player2' };
  }
  return { isValid: true, isPartial: true };
}

export function validateMatchTiebreakInput(
  result: { p1Points: number; p2Points: number },
): SetValidation {
  return validateMatchTiebreakPoints(
    result.p1Points,
    result.p2Points,
    `Maximum ${SCORING_LIMITS.MAX_TIEBREAK_POINTS_MATCH} points in match tiebreak`,
  );
}

export function validateMatchTiebreak(p1Points: number, p2Points: number): SetValidation {
  return validateMatchTiebreakPoints(
    p1Points,
    p2Points,
    `Match Tiebreak: maximum ${SCORING_LIMITS.MAX_TIEBREAK_POINTS_MATCH} points`,
  );
}

export function isTiebreakScoreImpossible(p1: number, p2: number): boolean {
  if (p1 < 0 || p2 < 0) return false;
  if (p1 === p2) return false;

  const winner = Math.max(p1, p2);
  const loser = Math.min(p1, p2);

  if (loser < 6 && winner > 7) return true;
  if (loser >= 6 && winner > loser + 2) return true;

  return false;
}
