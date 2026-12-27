import type { TennisFormat } from '@/core/scoring/types';
import type {
  CompletedSet,
  EditScoreMatchState,
  EditScoreState,
  EditScoreValidation,
} from '@/core/scoring/edit-score-state';
import type { SetEditData } from '@/core/scoring/edit-score-domain';

export interface UseEditScoreCalculatorParams {
  matchFormat: TennisFormat;
  completedSets: CompletedSet[];
  editableCompletedSets?: SetEditData[];
  state: EditScoreState;
  tiebreakP1: string;
  tiebreakP2: string;
  currentSets?: { player1: number; player2: number };
  floorCurrentSets?: { player1: number; player2: number } | null;
  floorTiebreak?: { player1: number; player2: number } | null;
}

export interface EditScoreCalculations {
  validation: EditScoreValidation;
  tiebreakValidation: {
    hasValidTiebreak: boolean;
    tiebreakComplete: boolean;
    tiebreakImpossible: boolean;
    tiebreakP1Num: number;
    tiebreakP2Num: number;
  };
  matchState: EditScoreMatchState;
  canAddNextSet: boolean;
  canConfirmSet: boolean;
  canConfirm: boolean;
  partial: boolean;
  showGamePointsAtZero: boolean;
  isPotentialMTSet: boolean;
  currentScoreBelowOriginal: boolean;
}
