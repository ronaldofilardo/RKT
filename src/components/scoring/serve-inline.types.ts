export type ServeAction = 'ace' | 'out' | 'net';
export type ServeStepName = 'first' | 'second';

export interface ServePiqueMeta {
  effect?: string;
  direction?: string;
  courtSide?: 'deuce' | 'ad';
}

/** Contrato entre o hook de estado e os componentes inline de saque. */
export interface ServeInlineControlsProps {
  step: ServeStepName;
  disabled: boolean;
  processing: boolean;
  openAction: ServeAction | null;
  onAction: (
    action: ServeAction,
    courtZone?: import('@/core/scoring/rally.types').CourtZone,
    meta?: ServePiqueMeta,
  ) => void;
  onConfirm: (
    effect?: string,
    direction?: string,
    courtZone?: import('@/core/scoring/rally.types').CourtZone,
    courtSide?: 'deuce' | 'ad',
  ) => void;
  onCancel: () => void;
}
