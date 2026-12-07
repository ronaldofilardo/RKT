import type { ScoringState, TennisFormat } from "@/core/scoring/types";
import type { SetEditData } from "@/core/scoring/edit-score-domain";
import { isMatchTiebreakSet } from "./use-session-manager.logic";
import { getMatchFormatRules, validateSetScore, isMatchTiebreakSetIndex } from "@/lib/matchConfig";
import { createEmptySetForFormat } from "@/core/scoring/format-rules";

// Set "em andamento" vazio que entra no array depois de um set finalizado.
// Sets Curtos 2/2: o próximo set nasce em 2-2 (e não 0-0) — ou como Match
// Tiebreak (games 0-0, tiebreak 0-0) quando a partida está 1x1. Demais
// formatos mantêm o set vazio 0-0.
export function buildNextEmptySet(
  format: TennisFormat,
  setsWon: { player1: number; player2: number },
  nextIndex: number,
): ScoringState["sets"][number] {
  if (isMatchTiebreakSetIndex(nextIndex, setsWon, format)) {
    return { player1: 0, player2: 0, isTiebreak: true, tiebreakScore: { player1: 0, player2: 0 } };
  }
  if (format === "SHORT_SET_2V2_NO_AD") {
    return createEmptySetForFormat(format);
  }
  return { player1: 0, player2: 0, isTiebreak: false, tiebreakScore: null };
}

function isTiebreakScoreWon(tb: { player1: number; player2: number }, minPoints: number): boolean {
  return (tb.player1 >= minPoints && tb.player1 - tb.player2 >= 2) ||
         (tb.player2 >= minPoints && tb.player2 - tb.player1 >= 2);
}

function isRegularSetEditFinalized(set: SetEditData, format: string): boolean {
  if (set.tiebreakScore && isTiebreakScoreWon(set.tiebreakScore, 7)) return true;
  try {
    const rules = getMatchFormatRules(format as TennisFormat);
    return validateSetScore(set.p1Games, set.p2Games, rules).complete;
  } catch {
    const diff = Math.abs(set.p1Games - set.p2Games);
    const max = Math.max(set.p1Games, set.p2Games);
    return max >= 6 && diff >= 2;
  }
}

export function isLastSetEditFinalized(
  set: SetEditData,
  format: string,
  setResults: SetEditData[],
  index: number,
): boolean {
  if (!set || set.isPartial) return false;
  if (isMatchTiebreakSet(index, setResults, format)) {
    const tb = set.tiebreakScore ?? { player1: set.p1Games, player2: set.p2Games };
    return isTiebreakScoreWon(tb, 10);
  }
  return isRegularSetEditFinalized(set, format);
}
