'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { ServeAction, ServeInlineControlsProps } from '@/components/scoring/serve-inline.types';
import type { ScoringPageDerived, ScoringPageEffects, ScoringPageState } from './use-scoring-page-chrome';
import { useServeMatchPointConfirm } from './use-serve-match-point-confirm';

/**
 * Estado da UI de saque em /scoring: checkboxes de detalhe (rodapé) e qual
 * painel inline (Ace/Out/Net) está expandido sob o card do sacador.
 * A regra de negócio continua nos handlers existentes (confirmServerEffect, confirmServeError, record...).
 */
export function useServeInlineControls(
  state: ScoringPageState,
  handlers: ScoringPageEffects,
  derived: ScoringPageDerived,
) {
  const [aceDetails, setAceDetails] = useState(false);
  const [dfDetails, setDfDetails] = useState(false);
  const [openAction, setOpenAction] = useState<ServeAction | null>(null);
  const step = state.serveErrorState?.serveStep === 'second' ? 'second' : 'first';
  const disabled = Boolean(derived.isFinished || derived.isProcessingPoint || !state.match?.initialServerId || state.match?.state === 'SCHEDULED');
  const { dismissServeErrorDetails, startServeErrorDetails } = handlers;
  const { serveMatchPointModal, requestConfirm } = useServeMatchPointConfirm({
    match: state.match,
    effectiveScoreState: derived.effectiveScoreState,
    serveStep: step,
    handlers,
  });

  const openRef = useRef(openAction);
  openRef.current = openAction;

  const close = useCallback(() => {
    if (openRef.current && openRef.current !== 'ace') dismissServeErrorDetails();
    setOpenAction(null);
  }, [dismissServeErrorDetails]);

  const onAction = (action: ServeAction, courtZone?: import('@/core/scoring/rally.types').CourtZone) => {
    if (!state.match?.initialServerId || state.match?.state === 'SCHEDULED') {
      state.open('setup');
      return;
    }
    if (disabled) return;
    if (openAction === action) return close();
    
    if (action === 'ace') {
      if (aceDetails) {
        if (openRef.current === 'out' || openRef.current === 'net') {
          dismissServeErrorDetails();
        }
        setOpenAction('ace');
        return;
      }
      close();
      if (requestConfirm({ kind: 'ace', mode: 'direct', courtZone })) return;
      return handlers.recordAceDirectly(courtZone);
    }

    if (!dfDetails) {
      close();
      if (requestConfirm({ kind: 'double-fault', mode: 'direct', errorType: action, courtZone })) return;
      handlers.recordDirectServeError(action, step, courtZone);
    } else {
      setOpenAction(action);
      startServeErrorDetails(action, step);
    }
  };

  const onConfirm = (effect?: string, direction?: string, courtZone?: import('@/core/scoring/rally.types').CourtZone) => {
    const currentAction = openAction;
    setOpenAction(null);
    if (currentAction === 'ace') {
      if (requestConfirm({ kind: 'ace', mode: 'details', effect, direction, courtZone })) return;
      handlers.confirmServerEffect(effect, direction, courtZone);
      return;
    }
    if (requestConfirm({ kind: 'double-fault', mode: 'details', effect, direction, courtZone })) return;
    handlers.confirmServeError(effect, direction, courtZone);
  };

  // Fecha o painel quando o contexto muda por outro caminho (ponto, undo, modal, troca de sacador).
  const resetKey = `${state.pointsHistory?.length ?? 0}|${step}|${state.activeModal ?? ''}|${derived.p1IsServing}`;
  const closeRef = useRef(close);
  closeRef.current = close;
  useEffect(() => {
    if (openRef.current) closeRef.current();
  }, [resetKey]);

  const toggle = (set: (fn: (v: boolean) => boolean) => void) => () => { close(); set((v) => !v); };

  const controls: ServeInlineControlsProps = {
    step, disabled, processing: Boolean(derived.isProcessingPoint), openAction, onAction, onConfirm, onCancel: close,
  };
  return {
    controls,
    serveMatchPointModal,
    requestConfirm,
    options: {
      aceDetailsEnabled: aceDetails,
      dfDetailsEnabled: dfDetails,
      onAceDetailsToggle: toggle(setAceDetails),
      onDfDetailsToggle: toggle(setDfDetails),
    },
  };
}

export type ServeInlineControlsState = ReturnType<typeof useServeInlineControls>;
