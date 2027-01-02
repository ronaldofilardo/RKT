'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { ServeAction, ServeInlineControlsProps, ServePiqueMeta } from '@/components/scoring/serve-inline.types';
import type { CourtZone } from '@/core/scoring/rally.types';
import type { ScoringPageDerived, ScoringPageEffects, ScoringPageState } from './use-scoring-page-chrome';
import { useServeMatchPointConfirm } from './use-serve-match-point-confirm';
import { dispatchServeAction } from './serve-inline-controls.logic';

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
  const detailsSnapshotRef = useRef<{ ace: boolean; df: boolean } | null>(null);
  const step = state.serveErrorState?.serveStep === 'second' ? 'second' : 'first';
  const disabled = Boolean(derived.isFinished || derived.isProcessingPoint || derived.isSetupNeeded);
  const { dismissServeErrorDetails } = handlers;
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

  const onAction = (action: ServeAction, courtZone?: CourtZone, meta?: ServePiqueMeta) =>
    dispatchServeAction({
      action, courtZone, meta, state, handlers, step, disabled,
      openAction, openRefCurrent: openRef.current, aceDetails, dfDetails,
      close, setOpenAction, requestConfirm,
    });

  const onConfirm = (effect?: string, direction?: string, courtZone?: CourtZone, courtSide?: 'deuce' | 'ad') => {
    const currentAction = openAction;
    setOpenAction(null);
    if (currentAction === 'ace') {
      if (requestConfirm({ kind: 'ace', mode: 'details', effect, direction, courtZone, ...(courtSide ? { courtSide } : {}) })) return;
      if (courtSide) handlers.confirmServerEffect(effect, direction, courtZone, courtSide);
      else handlers.confirmServerEffect(effect, direction, courtZone);
      return;
    }
    if (requestConfirm({ kind: 'double-fault', mode: 'details', effect, direction, courtZone, ...(courtSide ? { courtSide } : {}) })) return;
    if (courtSide) handlers.confirmServeError(effect, direction, courtZone, courtSide);
    else handlers.confirmServeError(effect, direction, courtZone);
  };

  const resetKey = `${step}|${state.activeModal ?? ''}|${derived.p1IsServing}`;
  const closeRef = useRef(close);
  closeRef.current = close;
  useEffect(() => {
    if (openRef.current) closeRef.current();
  }, [resetKey, state.scoreState]);

  const toggle = (set: (fn: (v: boolean) => boolean) => void) => () => {
    if (detailsSnapshotRef.current) return;
    close(); set((v) => !v);
  };
  const disableDetailsForPique = useCallback(() => {
    detailsSnapshotRef.current = { ace: aceDetails, df: dfDetails };
    close();
    setAceDetails(false);
    setDfDetails(false);
  }, [aceDetails, dfDetails, close]);
  const restoreDetailsFromPique = useCallback(() => {
    const snap = detailsSnapshotRef.current;
    detailsSnapshotRef.current = null;
    if (snap) { setAceDetails(snap.ace); setDfDetails(snap.df); }
  }, []);

  const controls: ServeInlineControlsProps = {
    step, disabled, processing: Boolean(derived.isProcessingPoint), openAction, onAction, onConfirm, onCancel: close,
  };
  return {
    controls, serveMatchPointModal, requestConfirm, disableDetailsForPique, restoreDetailsFromPique,
    options: {
      aceDetailsEnabled: aceDetails, dfDetailsEnabled: dfDetails,
      onAceDetailsToggle: toggle(setAceDetails), onDfDetailsToggle: toggle(setDfDetails),
    },
  };
}

export type ServeInlineControlsState = ReturnType<typeof useServeInlineControls>;
