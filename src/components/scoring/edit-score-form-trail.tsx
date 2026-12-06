'use client';

import type { SetInputFormProps } from './edit-score-form';
import { EditScoreFormActions } from './edit-score-form-actions';

interface EditScoreFormTrailProps {
  props: SetInputFormProps;
  isMatchOver: boolean;
}

/** Fim do formulário: ações de confirmação do set e avisos de encerramento/piso. */
export function EditScoreFormTrail({ props, isMatchOver }: EditScoreFormTrailProps) {
  return (
    <EditScoreFormActions
      isSetTrulyCompleted={props.isSetTrulyCompleted}
      matchWouldEnd={props.matchWouldEnd}
      isMatchOver={isMatchOver}
      canConfirmSet={props.canConfirmSet}
      totalEditedSets={props.totalEditedSets}
      onConfirmSet={props.onConfirmSet}
      p1Val={props.p1Val}
      p2Val={props.p2Val}
      playerNames={props.playerNames}
      p1SetsWon={props.p1SetsWon}
      p2SetsWon={props.p2SetsWon}
      partial={props.partial}
      floorCurrentSets={props.floorCurrentSets}
    />
  );
}
