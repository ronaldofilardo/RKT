import { unwrapScoreState } from "./match-validator-envelope";
import { isCurrentGameRegressing, isTiebreakRegressing } from "./match-validator-points.logic";
import { validateCompletedSetsImmutable } from "./match-validator-completed-sets.logic";
import type { ValidationResult } from "./match-validator-types";

function isSetsWonRegressing(
  oldWon: { player1?: number; player2?: number },
  newWon: { player1?: number; player2?: number },
): boolean {
  return (
    typeof newWon.player1 === "number" &&
    typeof newWon.player2 === "number" &&
    (newWon.player1 < (oldWon.player1 ?? 0) || newWon.player2 < (oldWon.player2 ?? 0))
  );
}

function isSameGameScoreRegressing(
  oldWon: { player1?: number; player2?: number },
  newWon: { player1?: number; player2?: number },
  oldLastSet: { player1?: number; player2?: number } | undefined,
  newLastSet: { player1?: number; player2?: number } | undefined,
  oldGame: unknown,
  newGame: unknown,
): boolean {
  if (typeof newWon.player1 !== "number" || typeof newWon.player2 !== "number") return false;
  if (newWon.player1 !== oldWon.player1 || newWon.player2 !== oldWon.player2) return false;
  if (!isCurrentGameRegressing(oldGame as any, newGame as any)) return false;
  return oldLastSet && newLastSet
    ? oldLastSet.player1 === newLastSet.player1 && oldLastSet.player2 === newLastSet.player2
    : true;
}

export function validateScoreProgression(
  rawOldScoreState: unknown,
  rawNewScoreState: unknown,
  allowScoreEdit?: boolean,
  isManualScoreEdit?: boolean,
): ValidationResult | null {
  const oldState = unwrapScoreState(rawOldScoreState);
  const newState = unwrapScoreState(rawNewScoreState);
  const oldWon = oldState?.setsWon ?? { player1: 0, player2: 0 };
  const newWon = newState?.setsWon ?? { player1: 0, player2: 0 };

  if (!isManualScoreEdit && isSetsWonRegressing(oldWon, newWon)) {
    return { error: "SCORE_REGRESSION: Placar não pode ser inferior ao estado atual", valid: false };
  }
  const immutableError = validateCompletedSetsImmutable(rawOldScoreState, rawNewScoreState);
  if (immutableError) return immutableError;

  const oldLastSet = oldState?.sets?.[(oldState.sets.length || 1) - 1];
  const newLastSet = newState?.sets?.[(newState.sets.length || 1) - 1];
  if (oldLastSet && newLastSet && isTiebreakRegressing(oldLastSet, newLastSet)) {
    return { error: "SCORE_REGRESSION: Tie-break não pode regredir", valid: false };
  }
  if (!allowScoreEdit && isSameGameScoreRegressing(oldWon, newWon, oldLastSet, newLastSet, oldState?.currentGame, newState?.currentGame)) {
    return { error: "SCORE_REGRESSION: Placar não pode ser inferior ao estado atual", valid: false };
  }
  return null;
}
