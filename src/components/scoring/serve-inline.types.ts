export type ServeAction = 'ace' | 'out' | 'net';
export type ServeStepName = 'first' | 'second';

/** Contrato entre o hook de estado e os componentes inline de saque. */
export interface ServeInlineControlsProps {
  step: ServeStepName;
  disabled: boolean;
  processing: boolean;
  openAction: ServeAction | null;
  onAction: (action: ServeAction, courtZone?: import('@/core/scoring/rally.types').CourtZone) => void;
  onConfirm: (
    effect?: string,
    direction?: string,
    courtZone?: import('@/core/scoring/rally.types').CourtZone
  ) => void;
  onCancel: () => void;
}
