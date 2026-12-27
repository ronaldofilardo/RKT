import { useMemo } from 'react';
import {
  calculateValidation,
  calculateMatchState,
  calculateTiebreakValidation,
} from '@/core/scoring/edit-score-state';
import type { SetEditData } from '@/core/scoring/edit-score-domain';
import { evaluateCanConfirm, evaluateCanConfirmSet } from '@/core/scoring/edit-score-calculator.confirm';
import { evaluateCanAddNextSet, evaluateShowGamePointsAtZero } from '@/core/scoring/edit-score-calculator.set-gates';
import { evaluateCurrentScoreBelowOriginal } from '@/core/scoring/edit-score-calculator.floor';
import type { EditScoreCalculations, UseEditScoreCalculatorParams } from './use-edit-score-calculator.types';

export function useEditScoreCalculator({
  matchFormat,
  completedSets,
  editableCompletedSets,
  state,
  tiebreakP1,
  tiebreakP2,
  currentSets,
  floorCurrentSets,
  floorTiebreak,
}: UseEditScoreCalculatorParams): EditScoreCalculations {
  const effectiveCompletedCount = editableCompletedSets?.length ?? completedSets.length;
  const totalEditedSets = state.newSets.length + effectiveCompletedCount;

  const validation = useMemo(() => {
    const setResults: SetEditData[] = [
      ...completedSets.map((cs) => ({ p1Games: cs.games.player1, p2Games: cs.games.player2, isPartial: false })),
      ...state.newSets,
    ];
    return calculateValidation({
      p1Input: state.p1Input,
      p2Input: state.p2Input,
      matchFormat,
      totalEditedSets,
      setResults,
      tiebreakP1,
      tiebreakP2,
    });
  }, [state.p1Input, state.p2Input, matchFormat, state.newSets, totalEditedSets, completedSets, tiebreakP1, tiebreakP2]);

  const tiebreakValidation = useMemo(
    () => calculateTiebreakValidation(tiebreakP1, tiebreakP2, validation.hasTiebreak || !!validation.setValidation?.tiebreakRequired),
    [tiebreakP1, tiebreakP2, validation.hasTiebreak, validation.setValidation],
  );

  const matchState = useMemo(
    () => calculateMatchState({ matchFormat, completedSets, newSets: state.newSets, validation, totalEditedSets, currentSets }),
    [matchFormat, completedSets, state.newSets, validation, totalEditedSets, currentSets],
  );

  const canAddNextSet = useMemo(
    () => evaluateCanAddNextSet(validation, matchState, tiebreakValidation),
    [validation, matchState, tiebreakValidation],
  );

  const canConfirmSet = useMemo(
    () => evaluateCanConfirmSet(validation, tiebreakValidation, matchState),
    [validation, tiebreakValidation, matchState],
  );

  const canConfirm = useMemo(
    () => evaluateCanConfirm({
      validation,
      matchState,
      newSetsCount: state.newSets.length,
      p1Points: state.p1Points,
      p2Points: state.p2Points,
      completedSetsCount: completedSets.length,
      tiebreakImpossible: tiebreakValidation.tiebreakImpossible,
      floorCurrentSets,
      floorTiebreak,
      tiebreakP1Num: tiebreakValidation.tiebreakP1Num,
      tiebreakP2Num: tiebreakValidation.tiebreakP2Num,
    }),
    [validation, matchState, state.newSets.length, state.p1Points, state.p2Points, completedSets.length, tiebreakValidation.tiebreakImpossible, tiebreakValidation.tiebreakP1Num, tiebreakValidation.tiebreakP2Num, floorCurrentSets, floorTiebreak],
  );

  const showGamePointsAtZero = useMemo(
    () => evaluateShowGamePointsAtZero(validation, completedSets.length, state.newSets),
    [validation, completedSets.length, state.newSets],
  );

  const currentScoreBelowOriginal = useMemo(
    () => evaluateCurrentScoreBelowOriginal({
      floorCurrentSets,
      floorTiebreak,
      validation,
      tiebreakP1Num: tiebreakValidation.tiebreakP1Num,
      tiebreakP2Num: tiebreakValidation.tiebreakP2Num,
    }),
    [floorCurrentSets, floorTiebreak, validation, tiebreakValidation.tiebreakP1Num, tiebreakValidation.tiebreakP2Num],
  );

  return {
    validation,
    tiebreakValidation,
    matchState,
    canAddNextSet,
    canConfirmSet,
    canConfirm,
    partial: validation.bothFilled && !validation.isSetTrulyCompleted,
    showGamePointsAtZero,
    isPotentialMTSet: matchState.isPotentialMTSet,
    currentScoreBelowOriginal,
  };
}
