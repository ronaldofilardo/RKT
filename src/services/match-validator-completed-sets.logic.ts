import { unwrapScoreState } from "./match-validator-envelope";
import type { ValidationResult } from "./match-validator-types";

const IMMUTABLE_ERROR: ValidationResult = {
  error: "COMPLETED_SET_IMMUTABLE: Sets encerrados não podem ser editados",
  valid: false,
};

function hasTiebreakChanged(
  oldTb: { player1: number; player2: number } | null | undefined,
  newTb: { player1: number; player2: number } | null | undefined,
): boolean {
  const hasOld = oldTb != null;
  const hasNew = newTb != null;
  if (hasOld !== hasNew) return true;
  if (!hasOld || !hasNew) return false;
  return oldTb.player1 !== newTb.player1 || oldTb.player2 !== newTb.player2;
}

export function validateCompletedSetsImmutable(
  rawOldScoreState: unknown,
  rawNewScoreState: unknown,
): ValidationResult | null {
  const oldState = unwrapScoreState(rawOldScoreState);
  const newState = unwrapScoreState(rawNewScoreState);
  if (!oldState?.sets || !newState?.sets) return null;

  const oldWon = (oldState.setsWon?.player1 ?? 0) + (oldState.setsWon?.player2 ?? 0);
  const completedCount = Math.min(oldWon, oldState.sets.length);
  if (completedCount === 0) return null;
  if (newState.sets.length < completedCount) return IMMUTABLE_ERROR;

  for (let i = 0; i < completedCount; i++) {
    const oldSet = oldState.sets[i];
    const newSet = newState.sets[i];
    if (!oldSet || !newSet) return IMMUTABLE_ERROR;
    if (oldSet.player1 !== newSet.player1 || oldSet.player2 !== newSet.player2) {
      return IMMUTABLE_ERROR;
    }
    if (hasTiebreakChanged(oldSet.tiebreakScore, newSet.tiebreakScore)) {
      return IMMUTABLE_ERROR;
    }
  }

  return null;
}
