'use client';

import { useCallback, useEffect, useState } from 'react';
import type { ServeInlineControlsProps } from '@/components/scoring/serve-inline.types';
import type { HowPointEnded, WhereWinner } from '@/components/scoring/usePointAnnotationFlow';
import type { PiqueRegisterMeta } from '@/components/scoring/pique-court-modal';
import type { CourtZone } from '@/core/scoring/rally.types';
import type { ServeCourtSide } from '@/core/scoring/court-allowed-zone.types';
import { courtSide } from '@/core/scoring/doubles-members';
import type { ScoringAnnotationFlow } from './use-scoring-annotation-flow';
import {
  applyPiqueRegister, resolvePendingPiqueSide, toPiqueLabelTrigger, type PendingPiqueTrigger,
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
  const [noAdSideOverride, setNoAdSideOverride] = useState<ServeCourtSide | null>(null);
  const isSecondServe = annotation.serveStep === 'second' || annotation.hasFirstServeError;

  useEffect(() => { setPending(null); }, [
    piqueEnabled, annotation.scoreState, annotation.serveStep, annotation.hasFirstServeError,
    annotation.disabled, annotation.isActive, annotation.isDetails,
    currentServer, annotation.flow.howEnded, annotation.flow.step,
  ]);
  // Preserva o lado escolhido no No-Ad entre 1ª falta e 2º saque; limpa quando o ponto encerra.
  useEffect(() => { setNoAdSideOverride(null); }, [annotation.scoreState, currentServer]);

  const closeOpenServe = useCallback(() => { if (serveControls?.openAction) serveControls.onCancel(); }, [serveControls]);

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
    if (!piqueEnabled || faultType === 'net') { serveControls?.onAction(faultType, undefined); return; }
    if (annotation.disabled) return;
    closeOpenServe();
    setPending({ kind: 'fault', faultType });
  }, [annotation, closeOpenServe, piqueEnabled, serveControls]);

  const onSelectWhereWinner = useCallback((where: WhereWinner) => { annotation.selectWhereWinner(where); }, [annotation]);
  const onSelectWinnerFromCard = useCallback((side: 'player1' | 'player2') => { annotation.selectWinnerFromCard(side); }, [annotation]);

  const onRegister = useCallback((zone: CourtZone | null, meta?: PiqueRegisterMeta) => {
    const current = pending;
    setPending(null);
    applyPiqueRegister({ current, zone, meta, annotation, serveControls, aceDetailsEnabled, dfDetailsEnabled });
  }, [aceDetailsEnabled, annotation, dfDetailsEnabled, pending, serveControls]);

  const onCancel = useCallback(() => setPending(null), []);
  const initialSide = resolvePendingPiqueSide(pending, currentServer);
  const actionLabel = formatPiqueActionLabel(toPiqueLabelTrigger(pending), isSecondServe ? 'second' : 'first');
  const allowInvertSide = pending?.kind === 'how-ended' && pending.option !== 'ACE';
  const serveCourtSide = annotation.scoreState?.sets ? courtSide(annotation.scoreState) : 'deuce';

  return {
    isOpen: Boolean(pending), initialSide, actionLabel, allowInvertSide,
    pendingTrigger: pending, serveCourtSide, serveSideOverride: noAdSideOverride,
    onServeSideOverrideChange: setNoAdSideOverride,
    isDoubles: Boolean(annotation.isDoubles), isDecidingPoint: Boolean(annotation.isDecidingPoint),
    onSelectHowEnded, onSelectFault, onSelectWhereWinner, onSelectWinnerFromCard, onRegister, onCancel,
  };
}

export type PiquePopupFlow = ReturnType<typeof usePiquePopupFlow>;
