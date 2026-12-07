import type { SetEditData } from "@/core/scoring/edit-score-domain";

const MT_SET_INDEX_BY_FORMAT: Record<string, number> = {
  MATCH_TB_10: 0,
  BEST_OF_5: 4,
  BEST_OF_5_MATCH_TB: 4,
  BEST_OF_3_MATCH_TB: 2,
  SHORT_SET_2V2_NO_AD: 2,
  BEST_OF_3_NO_AD: 2,
};

function resolveSetWinner(s: SetEditData): 'player1' | 'player2' | null {
  if (s.p1Games > s.p2Games) return 'player1';
  if (s.p2Games > s.p1Games) return 'player2';
  const tb = s.tiebreakScore;
  if (!tb || tb.player1 === tb.player2) return null;
  return tb.player1 > tb.player2 ? 'player1' : 'player2';
}

function countSetsWonBefore(setResults: SetEditData[], uptoIndex: number): { player1: number; player2: number } {
  let player1 = 0;
  let player2 = 0;
  for (let i = 0; i < uptoIndex; i++) {
    const s = setResults[i];
    if (!s || s.isPartial) continue;
    const winner = resolveSetWinner(s);
    if (winner === 'player1') player1++;
    else if (winner === 'player2') player2++;
  }
  return { player1, player2 };
}

function hasDeciderReached(setResults: SetEditData[], format: string, idx: number): boolean {
  if (format === 'MATCH_TB_10') return true;
  const needed = idx / 2;
  const { player1, player2 } = countSetsWonBefore(setResults, idx);
  return player1 === needed && player2 === needed;
}

function isMtSetWon(set: SetEditData): boolean {
  const tbScore = set.tiebreakScore;
  const p1Score = tbScore ? tbScore.player1 : set.p1Games;
  const p2Score = tbScore ? tbScore.player2 : set.p2Games;
  return (p1Score >= 10 && p1Score - p2Score >= 2) || (p2Score >= 10 && p2Score - p1Score >= 2);
}

export function validateMatchTiebreakComplete(
  setResults: SetEditData[],
  format: string
): { valid: boolean; error?: string } {
  const matchTiebreakIdx = MT_SET_INDEX_BY_FORMAT[format] ?? null;
  if (matchTiebreakIdx === null || setResults.length <= matchTiebreakIdx) return { valid: true };
  if (!hasDeciderReached(setResults, format, matchTiebreakIdx)) return { valid: true };

  const set = setResults[matchTiebreakIdx];
  if (!set || set.isPartial) return { valid: true };

  const isBo5RegularFifth = format === 'BEST_OF_5' && set.tiebreakScore == null && !(set.p1Games === 6 && set.p2Games === 6);
  if (isBo5RegularFifth || isMtSetWon(set)) return { valid: true };

  return {
    valid: false,
    error: 'MATCH_TIEBREAK_INCOMPLETE: Match tie-break requer 10 pontos com diferença mínima de 2',
  };
}
