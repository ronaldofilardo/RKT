import type { MatchScoreState } from "@/schemas/match";

/** Derivados de MatchScoreState para casar exatamente com o que flui das rotas. */
type MatchSetScore = MatchScoreState["sets"][number];
type MatchGameScore = MatchScoreState["currentGame"];
type TiebreakScore = NonNullable<MatchSetScore["tiebreakScore"]>;

export function getGamePointCount(cg: MatchGameScore | null | undefined, player: "player1" | "player2"): number {
  if (!cg) return 0;
  if (cg.isDeuce) return cg.advantage === player ? 4 : 3;
  return typeof cg[player] === "number" ? cg[player] : 0;
}

function isCoordinateRegressing(oldP1: number, oldP2: number, newP1: number, newP2: number): boolean {
  return newP1 < oldP1 || newP2 < oldP2;
}

export function isCurrentGameRegressing(oldCG: MatchGameScore | null | undefined, newCG: MatchGameScore | null | undefined): boolean {
  if (!oldCG || !newCG) return false;
  return isCoordinateRegressing(
    getGamePointCount(oldCG, "player1"), getGamePointCount(oldCG, "player2"),
    getGamePointCount(newCG, "player1"), getGamePointCount(newCG, "player2"),
  );
}

function tiebreakWinner(tb: TiebreakScore): "player1" | "player2" | null {
  if (tb.player1 === tb.player2) return null;
  return tb.player1 > tb.player2 ? "player1" : "player2";
}

function isSameWinnerCorrection(oldTb: TiebreakScore, newTb: TiebreakScore): boolean {
  const oldWinner = tiebreakWinner(oldTb);
  return oldWinner !== null && oldWinner === tiebreakWinner(newTb);
}

function isTiebreakSetScoreRegressing(oldSet: MatchSetScore, newSet: MatchSetScore): boolean {
  const isOldStartedTb = Boolean(oldSet.isTiebreak && (oldSet.player1 > 0 || oldSet.player2 > 0));
  if (oldSet.tiebreakScore && !newSet.tiebreakScore && isOldStartedTb) {
    return isCoordinateRegressing(oldSet.player1, oldSet.player2, newSet.player1, newSet.player2);
  }
  const isSixAllTb = Boolean(oldSet.isTiebreak && !oldSet.tiebreakScore && oldSet.player1 >= 6 && oldSet.player2 >= 6);
  return isSixAllTb && (newSet.player1 > 0 || newSet.player2 > 0)
    ? isCoordinateRegressing(oldSet.player1, oldSet.player2, newSet.player1, newSet.player2)
    : false;
}

export function isTiebreakRegressing(oldSet: MatchSetScore | null | undefined, newSet: MatchSetScore | null | undefined): boolean {
  if (!oldSet || !newSet) return false;
  if (oldSet.tiebreakScore && newSet.tiebreakScore) {
    // Mesmo vencedor = correção (ex.: 10-8 → 10-6), não regressão.
    return isSameWinnerCorrection(oldSet.tiebreakScore, newSet.tiebreakScore)
      ? false
      : isCoordinateRegressing(oldSet.tiebreakScore.player1, oldSet.tiebreakScore.player2, newSet.tiebreakScore.player1, newSet.tiebreakScore.player2);
  }
  return isTiebreakSetScoreRegressing(oldSet, newSet);
}
