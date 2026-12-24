import type { SetEditData } from "@/core/scoring/edit-score-domain";
import { isMatchTiebreakSet } from "@/core/scoring/match-tiebreak-logic";

function tiebreakSetWinner(p1: number, p2: number, minTarget: number): "player1" | "player2" | null {
  if (p1 >= minTarget && p1 - p2 >= 2) return "player1";
  return p2 >= minTarget && p2 - p1 >= 2 ? "player2" : null;
}

function resolveSetWinnerSide(set: SetEditData, isMatchTiebreak: boolean): "player1" | "player2" | null {
  if (set.isPartial) return null;
  if (isMatchTiebreak) {
    const score = set.tiebreakScore ?? { player1: set.p1Games, player2: set.p2Games };
    return tiebreakSetWinner(score.player1, score.player2, 10);
  }
  if (set.tiebreakScore) {
    return tiebreakSetWinner(set.tiebreakScore.player1, set.tiebreakScore.player2, 7);
  }
  if (set.p1Games === set.p2Games) return null;
  return set.p1Games > set.p2Games ? "player1" : "player2";
}

export function calculateSetsWon(setResults: SetEditData[], format: string): { player1: number; player2: number } {
  let p1Sets = 0;
  let p2Sets = 0;
  for (let i = 0; i < setResults.length; i++) {
    const winner = resolveSetWinnerSide(setResults[i], isMatchTiebreakSet(i, setResults, format));
    if (winner === "player1") p1Sets++;
    else if (winner === "player2") p2Sets++;
  }
  return { player1: p1Sets, player2: p2Sets };
}
