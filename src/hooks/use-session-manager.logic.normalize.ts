import { isMatchTiebreakSet } from "@/core/scoring/match-tiebreak-logic";
import { isMatchTiebreakSetIndex as isMatchTiebreakSetIndexCanonical, type TennisFormat } from "@/lib/matchConfig";

/** Forma mínima de set que esta normalização manipula. */
interface TiebreakNormalizableSet {
  player1: number;
  player2: number;
  isTiebreak?: boolean;
  tiebreakScore?: { player1: number; player2: number } | null;
}

/** Forma mínima de estado que esta normalização manipula (snapshot/bank). */
interface TiebreakNormalizableState {
  sets?: TiebreakNormalizableSet[];
}

function isMatchTiebreakFormatType(format: string): boolean {
  return format === 'MATCH_TB_10' || format === 'BEST_OF_3_MATCH_TB' ||
         format === 'BEST_OF_5_MATCH_TB' || format === 'BEST_OF_5' ||
         format === 'SHORT_SET_2V2_NO_AD' || format === 'BEST_OF_3_NO_AD';
}

function countPreviousSetsWon(sets: TiebreakNormalizableSet[], uptoIndex: number) {
  let player1 = 0;
  let player2 = 0;
  for (let i = 0; i < uptoIndex; i++) {
    const s = sets[i];
    if (!s) continue;
    const isFinished = !s.isTiebreak || Boolean(s.tiebreakScore);
    if (!isFinished) continue;
    if (s.player1 > s.player2) player1++;
    else if (s.player2 > s.player1) player2++;
  }
  return { player1, player2 };
}

export function normalizeMatchTiebreakState(
  scoreState: TiebreakNormalizableState | null | undefined,
  format: string,
): TiebreakNormalizableState | null | undefined {
  if (!scoreState) return scoreState;

  if (!isMatchTiebreakFormatType(format)) return scoreState;

  const result: TiebreakNormalizableState = { ...scoreState };
  if (!result.sets || result.sets.length < 1) return result;

  const sets = [...result.sets];
  const setIndex = format === 'MATCH_TB_10' ? 0 : sets.length - 1;
  const set = sets[setIndex];
  const setsWon = countPreviousSetsWon(sets, setIndex);
  const currentSetGames = set ? { player1: set.player1, player2: set.player2 } : undefined;
  const isDecisiveMt = isMatchTiebreakSetIndexCanonical(
    setIndex,
    setsWon,
    format as TennisFormat,
    currentSetGames,
  );

  if (isDecisiveMt && set && (set.player1 > 0 || set.player2 > 0) && !set.isTiebreak && !set.tiebreakScore) {
    const newSet = {
      ...set,
      tiebreakScore: { player1: set.player1, player2: set.player2 },
      player1: 0,
      player2: 0,
      isTiebreak: true,
    };

    result.sets = format === 'MATCH_TB_10' ? [newSet] : sets.map((s, idx) => (idx === setIndex ? newSet : s));
  } else {
    result.sets = sets;
  }

  return result;
}

export { isMatchTiebreakSet };
