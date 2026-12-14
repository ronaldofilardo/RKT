'use client';

import { useCallback } from 'react';
import type { usePointAnnotationFlow, HowPointEnded } from '@/components/scoring/usePointAnnotationFlow';
import type { ScoringPageEffects, ScoringPageState } from './use-scoring-page-chrome';

import type { ServeMatchPointPending } from './use-serve-match-point-confirm';

type FlowControls = ReturnType<typeof usePointAnnotationFlow>;

interface ServeCallbacksParams {
  state: ScoringPageState;
  handlers: ScoringPageEffects;
  flowControls: FlowControls;
  disabled: boolean;
  serveStep: 'first' | 'second';
  onServeAction?: (action: 'ace' | 'out' | 'net', courtZone?: import('@/core/scoring/rally.types').CourtZone) => void;
  requestServeConfirm?: (next: ServeMatchPointPending) => boolean;
}

/** Callbacks do fluxo de saque (ace / falta de saque) da anotação de ponto. */
export function useScoringServeCallbacks({
  state,
  handlers,
  flowControls,
  disabled,
  serveStep,
  onServeAction,
  requestServeConfirm,
}: ServeCallbacksParams) {
  const { setStep, setHowEnded, setCourtZone, reset, flow } = flowControls;
  const courtZone = flow.courtZone ?? undefined;

  const cancelServe = useCallback(() => {
    setHowEnded(null);
    setCourtZone(null);
  }, [setHowEnded, setCourtZone]);

  const selectHowEnded = useCallback(
    (option: HowPointEnded, overrideCourtZone?: import('@/core/scoring/rally.types').CourtZone | null) => {
      if (!state.match?.initialServerId || state.match?.state === 'SCHEDULED') {
        state.open('setup');
        return;
      }
      if (disabled) return;
      const effectiveZone = overrideCourtZone !== undefined ? (overrideCourtZone ?? undefined) : courtZone;
      if (option === 'ACE') {
        setHowEnded('ACE');
        if (onServeAction) onServeAction('ace', effectiveZone);
        else handlers.recordAceDirectly(effectiveZone);
        return;
      }
      if (option === 'SERVE_FAULT') {
        const isFirst = serveStep === 'first';
        setHowEnded(isFirst ? null : 'SERVE_FAULT');
        if (onServeAction) onServeAction('out', effectiveZone);
        else handlers.recordDirectServeError('out', isFirst ? 'first' : 'second', effectiveZone);
        return;
      }
      setHowEnded(option);
      setStep('where-winner');
    },
    [disabled, setHowEnded, setStep, onServeAction, handlers, serveStep, state, courtZone],
  );

  const confirmAce = useCallback((effect?: string, direction?: string) => {
    reset('player1');
    if (requestServeConfirm?.({ kind: 'ace', mode: 'details', effect, direction, courtZone })) return;
    handlers.confirmServerEffect(effect, direction, courtZone);
  }, [handlers, requestServeConfirm, reset, courtZone]);

  const startServeFault = useCallback((errorType: 'out' | 'net') => {
    if (!state.match?.initialServerId || state.match?.state === 'SCHEDULED') {
      state.open('setup');
      return;
    }
    handlers.startServeErrorDetails(errorType, serveStep);
  }, [handlers, serveStep, state]);

  const confirmServeFault = useCallback((effect?: string, direction?: string) => {
    reset('player1');
    if (requestServeConfirm?.({ kind: 'double-fault', mode: 'details', effect, direction, courtZone })) return;
    handlers.confirmServeError(effect, direction, courtZone);
  }, [handlers, requestServeConfirm, reset, courtZone]);

  return { selectHowEnded, cancelServe, confirmAce, startServeFault, confirmServeFault };
}
