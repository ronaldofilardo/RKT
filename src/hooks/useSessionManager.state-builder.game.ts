import type { ScoringState } from "@/core/scoring/types";
import type { SetEditData } from "@/core/scoring/edit-score-domain";
import { parsePointValue } from "@/core/scoring/point.logic";
import { isMatchTiebreakSet } from "./use-session-manager.logic";

function resolveDeuceAndAdvantage(p1Val: number, p2Val: number): { isDeuce: boolean; advantage: "player1" | "player2" | null } {
  if (p1Val === 3 && p2Val === 3) return { isDeuce: true, advantage: null };
  if (p1Val === 4 && p2Val === 3) return { isDeuce: true, advantage: "player1" };
  if (p1Val === 3 && p2Val === 4) return { isDeuce: true, advantage: "player2" };
  return { isDeuce: false, advantage: null };
}

export function buildCurrentGame(
  setResults: SetEditData[],
  format: string,
  partialSet?: SetEditData,
): ScoringState["currentGame"] {
  const lastSetIdx = setResults.length - 1;
  // MTB concluído ou parcial não usa game points; o progresso fica em tiebreakScore.
  if (lastSetIdx >= 0 && isMatchTiebreakSet(lastSetIdx, setResults, format)) {
    return { player1: 0, player2: 0, isDeuce: false, advantage: null, secondServe: false };
  }
  const usePoints = partialSet?.isPartial === true;
  const p1Val = usePoints ? parsePointValue(partialSet.currentGamePoints?.player1 ?? 0) : 0;
  const p2Val = usePoints ? parsePointValue(partialSet.currentGamePoints?.player2 ?? 0) : 0;
  return { player1: p1Val, player2: p2Val, ...resolveDeuceAndAdvantage(p1Val, p2Val), secondServe: false };
}
