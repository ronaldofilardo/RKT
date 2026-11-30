'use client';

import { useCallback, useState } from 'react';
import type { usePointAnnotationFlow } from '@/components/scoring/usePointAnnotationFlow';
import type { ScoringPageState } from './use-scoring-page-chrome';

type FlowControls = ReturnType<typeof usePointAnnotationFlow>;

export interface MatchPointConfirmState {
  isOpen: boolean;
  winnerSide: 'player1' | 'player2' | null;
}

interface MatchPointConfirmDeps {
  state: ScoringPageState;
  setStep: FlowControls['setStep'];
  setWinner: FlowControls['setWinner'];
}

/** Confirmação de encerramento quando o ponto marcado decide a partida. */
export function useMatchPointConfirm({ state, setStep, setWinner }: MatchPointConfirmDeps) {
  const [matchPointConfirm, setMatchPointConfirm] = useState<MatchPointConfirmState>({
    isOpen: false,
    winnerSide: null,
  });

  const openMatchPointConfirm = useCallback((side: 'player1' | 'player2') => {
    setMatchPointConfirm({ isOpen: true, winnerSide: side });
  }, []);

  const closeMatchPointConfirm = useCallback(() => {
    setMatchPointConfirm({ isOpen: false, winnerSide: null });
  }, []);

  const confirmMatchPoint = useCallback(() => {
    const side = matchPointConfirm.winnerSide;
    if (!side) return;
    setMatchPointConfirm({ isOpen: false, winnerSide: null });
    setWinner(side);
    setStep('details');
    state.open('point-details', { winner: side });
  }, [matchPointConfirm.winnerSide, setWinner, setStep, state]);

  return { matchPointConfirm, openMatchPointConfirm, closeMatchPointConfirm, confirmMatchPoint };
}
