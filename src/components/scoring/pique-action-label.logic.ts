import type { HowPointEnded } from './usePointAnnotationFlow';

export type PiqueTriggerDescriptor =
  | { kind: 'how-ended'; option: HowPointEnded }
  | { kind: 'fault'; faultType: 'out' | 'net' };

export type PiqueServeStep = 'none' | 'first' | 'second';

const HOW_ENDED_LABELS: Partial<Record<HowPointEnded, string>> = {
  ACE: 'ACE',
  WINNER: 'Winner',
  ERRO_FORCADO: 'Erro Forçado',
  ERRO_NAO_FORCADO: 'Erro Não Forçado',
};

const FAULT_FIRST_LABELS: Record<'out' | 'net', string> = {
  out: 'OUT 1º',
  net: 'NET 1º',
};

const FAULT_SECOND_LABELS: Record<'out' | 'net', string> = {
  out: 'DF OUT',
  net: 'DF NET',
};

/** Resolve o rótulo curto do desfecho pendente no modal de quique. */
export function formatPiqueActionLabel(
  trigger: PiqueTriggerDescriptor | null,
  serveStep?: PiqueServeStep,
): string | undefined {
  if (!trigger) return undefined;
  if (trigger.kind === 'fault') {
    return serveStep === 'second'
      ? FAULT_SECOND_LABELS[trigger.faultType]
      : FAULT_FIRST_LABELS[trigger.faultType];
  }
  return HOW_ENDED_LABELS[trigger.option];
}

/** Formata o texto do botão primário do modal de quique. */
export function formatPiqueRegisterButtonLabel(actionLabel?: string | null): string {
  const trimmed = actionLabel?.trim();
  return trimmed ? `Registrar ${trimmed}` : 'Registrar';
}
