'use client';

import { useCallback, useEffect, useState } from 'react';
import type { ServeInlineControlsProps } from '@/components/scoring/serve-inline.types';
import type { HowPointEnded, WhereWinner } from '@/components/scoring/usePointAnnotationFlow';
import type { CourtZone } from '@/core/scoring/rally.types';
import type { ScoringAnnotationFlow } from './use-scoring-annotation-flow';
import {
  applyPiqueRegister,
  resolvePendingPiqueSide,
  toPiqueLabelTrigger,
  type PendingPiqueTrigger,
} from './pique-popup-flow.logic';
import { formatPiqueActionLabel } from '@/components/scoring/pique-action-label.logic';

export type { PendingPiqueTrigger } from './pique-popup-flow.logic';

interface UsePiquePopupFlowParams {
  piqueEnabled: boolean;
  annotation: ScoringAnnotationFlow;
  serveControls?: ServeInlineControlsProps;
  aceDetailsEnabled?: boolean;
  dfDetailsEnabled?: boolean;
  currentServer: 'player1' | 'player2';
}

export function usePiquePopupFlow({
  piqueEnabled, annotation, serveControls,
  aceDetailsEnabled = false, dfDetailsEnabled = false, currentServer,
}: UsePiquePopupFlowParams) {
  const [pending, setPending] = useState<PendingPiqueTrigger | null>(null);
  const isSecondServe = annotation.serveStep === 'second' || annotation.hasFirstServeError;

  useEffect(() => { setPending(null); }, [
    piqueEnabled, annotation.scoreState, annotation.serveStep, annotation.hasFirstServeError,
    annotation.disabled, annotation.isActive, annotation.isDetails,
    currentServer, annotation.flow.howEnded, annotation.flow.step,
  ]);

  const closeOpenServe = useCallback(() => {
    if (serveControls?.openAction) serveControls.onCancel();
  }, [serveControls]);

  const onSelectHowEnded = useCallback((option: HowPointEnded) => {
    if (option === 'ACE' && serveControls?.openAction === 'ace') {
      serveControls.onCancel(); annotation.cancelServe(); return;
    }
    closeOpenServe();
    if (!piqueEnabled || option === 'SERVE_FAULT') { annotation.selectHowEnded(option); return; }
    if (annotation.disabled) return;
    setPending({ kind: 'how-ended', option });
  }, [annotation, closeOpenServe, piqueEnabled, serveControls]);

  const onSelectFault = useCallback((faultType: 'out' | 'net') => {
    if (serveControls?.openAction === faultType) {
      serveControls.onCancel(); annotation.cancelServe(); return;
    }
    if (!piqueEnabled) { serveControls?.onAction(faultType, undefined); return; }
    if (annotation.disabled) return;
    closeOpenServe();
    setPending({ kind: 'fault', faultType });
  }, [annotation, closeOpenServe, piqueEnabled, serveControls]);

  const onSelectWhereWinner = useCallback((where: WhereWinner) => {
    annotation.selectWhereWinner(where);
  }, [annotation]);

  const onSelectWinnerFromCard = useCallback((side: 'player1' | 'player2') => {
    annotation.selectWinnerFromCard(side);
  }, [annotation]);

  const onRegister = useCallback((zone: CourtZone) => {
    const current = pending;
    setPending(null);
    applyPiqueRegister({ current, zone, annotation, serveControls, aceDetailsEnabled, dfDetailsEnabled });
  }, [aceDetailsEnabled, annotation, dfDetailsEnabled, pending, serveControls]);

  const onCancel = useCallback(() => setPending(null), []);
  const initialSide = resolvePendingPiqueSide(pending, currentServer);
  const actionLabel = formatPiqueActionLabel(toPiqueLabelTrigger(pending), isSecondServe ? 'second' : 'first');
  const allowInvertSide = !(pending?.kind === 'how-ended' && pending.option === 'ACE');

  return {
    isOpen: Boolean(pending), initialSide, actionLabel, allowInvertSide,
    onSelectHowEnded, onSelectFault, onSelectWhereWinner, onSelectWinnerFromCard, onRegister, onCancel,
  };
}

export type PiquePopupFlow = ReturnType<typeof usePiquePopupFlow>;
