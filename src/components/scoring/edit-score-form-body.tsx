'use client';

import type { RefObject } from 'react';
import type { SetInputFormProps } from './edit-score-form';
import { EditScoreFormHeader } from './edit-score-form-header';
import { EditScoreFormTrail } from './edit-score-form-trail';
import { EditScoreTiebreakInputs } from './edit-score-tiebreak-inputs';
import { EditScoreSetColumns } from './edit-score-set-columns';
import { EditScoreFormErrors, EditScoreFormFeedback } from './edit-score-form-feedback';

interface EditScoreFormBodyProps {
  props: SetInputFormProps;
  isMatchOver: boolean;
  p1InputRef: RefObject<HTMLInputElement>;
}

/** Corpo do formulário: cabeçalho com status inline, colunas de games/pontos, erros e tiebreak. */
export function EditScoreFormBody({ props, isMatchOver, p1InputRef }: EditScoreFormBodyProps) {
  const {
    matchFormat,
    totalEditedSets,
    currentServer,
    playerNames,
    p1Input,
    p2Input,
    floorTiebreak,
    floorValidationError,
    isMatchTiebreakSet,
    isPotentialMTSet,
    hasTiebreak,
    tiebreakP1,
    tiebreakP2,
    tiebreakComplete,
    tiebreakImpossible,
    p1Val,
    p2Val,
    onTiebreakInputChange,
    currentScoreBelowOriginal,
  } = props;

  const tbAt = matchFormat === 'PRO_SET_8' ? 9 : 6;
  const isTiebreakInputVisible =
    !isMatchTiebreakSet &&
    hasTiebreak &&
    p1Input &&
    p2Input &&
    ((p1Val === tbAt && p2Val === tbAt) ||
      (p1Val === tbAt + 1 && p2Val === tbAt) ||
      (p1Val === tbAt && p2Val === tbAt + 1));

  return (
    <div className="space-y-2.5 rounded-lg bg-telemetry-card border border-telemetry-border/10 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <EditScoreFormHeader
          totalEditedSets={totalEditedSets}
          isMatchTiebreakSet={isMatchTiebreakSet}
          isPotentialMTSet={isPotentialMTSet}
          showGamesHint={!isMatchTiebreakSet && !props.isSetTrulyCompleted}
        />
        <EditScoreFormFeedback
          p1Input={p1Input}
          p2Input={p2Input}
          playerNames={playerNames}
          totalEditedSets={totalEditedSets}
          isMatchTiebreakSet={isMatchTiebreakSet}
          isSetTrulyCompleted={props.isSetTrulyCompleted}
          hasTiebreak={hasTiebreak}
          tiebreakComplete={tiebreakComplete}
          validationError={props.validationError}
        />
      </div>

      <EditScoreSetColumns props={props} p1InputRef={p1InputRef} />

      <EditScoreFormErrors
        floorValidationError={floorValidationError}
        currentScoreBelowOriginal={currentScoreBelowOriginal}
      />

      {isTiebreakInputVisible && (
        <EditScoreTiebreakInputs
          playerNames={playerNames}
          currentServer={currentServer}
          tiebreakP1={tiebreakP1}
          tiebreakP2={tiebreakP2}
          tiebreakComplete={tiebreakComplete}
          tiebreakImpossible={tiebreakImpossible}
          floorTiebreak={floorTiebreak}
          onTiebreakInputChange={onTiebreakInputChange}
        />
      )}

      <EditScoreFormTrail props={props} isMatchOver={isMatchOver} />
    </div>
  );
}
