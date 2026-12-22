export interface SetBreakdown {
  setNumber: number;
  totalPoints: number;
  p1Points: number;
  p2Points: number;
  p1Games: number;
  p2Games: number;
  isTiebreak: boolean;
  isMatchTiebreak?: boolean;
  tiebreakP1?: number;
  tiebreakP2?: number;
  duration?: number;
  effectiveDuration?: number;
  p1Aces: number;
  p2Aces: number;
  p1DoubleFaults?: number;
  p2DoubleFaults?: number;
  p1Winners: number;
  p2Winners: number;
  p1Errors: number;
  p2Errors: number;
  p1ForcedErrors?: number;
  p2ForcedErrors?: number;
  p1UnforcedErrors?: number;
  p2UnforcedErrors?: number;
}
