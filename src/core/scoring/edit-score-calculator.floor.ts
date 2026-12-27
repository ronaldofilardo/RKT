import type { EditScoreValidation } from './edit-score-state';

export interface CurrentScoreFloorInput {
  floorCurrentSets?: { player1: number; player2: number } | null;
  floorTiebreak?: { player1: number; player2: number } | null;
  validation: Pick<EditScoreValidation, 'bothFilled' | 'p1Val' | 'p2Val' | 'hasTiebreak' | 'isSetTrulyCompleted'>;
  tiebreakP1Num: number;
  tiebreakP2Num: number;
}

export function evaluateCurrentScoreBelowOriginal({
  floorCurrentSets,
  floorTiebreak,
  validation,
  tiebreakP1Num,
  tiebreakP2Num,
}: CurrentScoreFloorInput): boolean {
  const gamesBelow = floorCurrentSets
    ? validation.bothFilled && (validation.p1Val < floorCurrentSets.player1 || validation.p2Val < floorCurrentSets.player2)
    : false;
  const tbBelow = floorTiebreak && validation.hasTiebreak && !validation.isSetTrulyCompleted
    ? (tiebreakP1Num < floorTiebreak.player1 || tiebreakP2Num < floorTiebreak.player2)
    : false;
  return gamesBelow || tbBelow;
}
