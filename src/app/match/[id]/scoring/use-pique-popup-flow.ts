'use client';

import { useCallback, useEffect, useState } from 'react';
import type { ServeInlineControlsProps } from '@/components/scoring/serve-inline.types';
import type { HowPointEnded } from '@/components/scoring/usePointAnnotationFlow';
import type { CourtZone } from '@/core/scoring/rally.types';
import type { ScoringAnnotationFlow } from './use-scoring-annotation-flow';
import { deriveCourtSide } from './derive-court-side.logic';

export type PendingPiqueTrigger =
  | { kind: 'how-ended'; option: HowPointEnded }
  | { kind: 'fault'; faultType: 'out' | 'net' };

interface UsePiquePopupFlowParams {
  piqueEnabled: boolean;
  annotation: ScoringAnnotationFlow;
  serveControls?: ServeInlineControlsProps;
  aceDetailsEnabled?: boolean;
  dfDetailsEnabled?: boolean;
  currentServer: 'player1' | 'player2';
}

export function usePiquePopupFlow({
  piqueEnabled,
  annotation,
  serveControls,
  aceDetailsEnabled = false,
  dfDetailsEnabled = false,
  currentServer,
}: UsePiquePopupFlowParams) {
  const [pending, setPending] = useState<PendingPiqueTrigger | null>(null);

  useEffect(() => {
    setPending(null);
  }, [piqueEnabled, annotation.pointCount, annotation.serveStep, annotation.disabled, annotation.isActive, annotation.isDetails]);

  const closeOpenServe = useCallback(() => {
    if (serveControls?.openAction) serveControls.onCancel();
  }, [serveControls]);

  const onSelectHowEnded = useCallback(
    (option: HowPointEnded) => {
      if (option === 'ACE' && serveControls?.openAction === 'ace') {
        serveControls.onCancel();
        annotation.cancelServe();
        return;
      }
      closeOpenServe();
      if (!piqueEnabled) {
        annotation.selectHowEnded(option);
        return;
      }
      if (annotation.disabled) return;
      setPending({ kind: 'how-ended', option });
    },
    [annotation, closeOpenServe, piqueEnabled, serveControls],
  );

  const onSelectFault = useCallback(
    (faultType: 'out' | 'net') => {
      if (serveControls?.openAction === faultType) {
        serveControls.onCancel();
        annotation.cancelServe();
        return;
      }
      if (!piqueEnabled) {
        serveControls?.onAction(faultType, annotation.flow.courtZone ?? undefined);
        return;
      }
      if (annotation.disabled) return;
      closeOpenServe();
      setPending({ kind: 'fault', faultType });
    },
    [annotation, closeOpenServe, piqueEnabled, serveControls],
  );

  const onRegister = useCallback(
    (zone: CourtZone) => {
      const current = pending;
      setPending(null);
      if (!current) return;
      if (current.kind === 'fault') {
        annotation.setCourtZone(dfDetailsEnabled ? zone : null);
        serveControls?.onAction(current.faultType, zone);
        return;
      }
      if (current.option === 'ACE') {
        annotation.setCourtZone(aceDetailsEnabled ? zone : null);
        annotation.selectHowEnded('ACE', zone);
        return;
      }
      annotation.setCourtZone(zone);
      annotation.selectHowEnded(current.option);
    },
    [aceDetailsEnabled, annotation, dfDetailsEnabled, pending, serveControls],
  );

  const onCancel = useCallback(() => setPending(null), []);

  const initialSide = deriveCourtSide({
    howEnded: pending?.kind === 'fault' ? 'SERVE_FAULT' : (pending?.option ?? null),
    whereWinner: null,
    step: annotation.flow.step,
    winner: annotation.flow.winner,
    currentServer,
  });

  return { isOpen: Boolean(pending), initialSide, onSelectHowEnded, onSelectFault, onRegister, onCancel };
}
