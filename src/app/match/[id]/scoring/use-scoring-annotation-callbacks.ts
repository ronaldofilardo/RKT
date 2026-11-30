'use client';

import { useCallback, useState } from 'react';
import type { DoublesFormation } from '@/core/scoring/types';
import type { usePointAnnotationFlow, WhereWinner } from '@/components/scoring/usePointAnnotationFlow';
import type { ScoringPageEffects, ScoringPageState } from './use-scoring-page-chrome';
import { useScoringServeCallbacks } from './use-scoring-serve-callbacks';
import { isMatchEndingPoint } from './scoring-point-checks.logic';

type FlowControls = ReturnType<typeof usePointAnnotationFlow>;

interface MatchPointConfirmState {
  isOpen: boolean;
  winnerSide: 'player1' | 'player2' | null;
}

export function useScoringAnnotationCallbacks(
  state: ScoringPageState,
  handlers: ScoringPageEffects,
  flowControls: FlowControls,
  disabled: boolean,
  serveStep: 'first' | 'second',
  onServeAction?: (action: 'ace' | 'out' | 'net') => void,
  currentServer: 'player1' | 'player2' = 'player1',
  isMatchPoint: boolean = false,
  effectiveScoreState: ScoringPageState['scoreState'] | null = null,
  matchFormat?: string,
) {
  const { flow, setStep, setWhereWinner, setDoublesFormation, setWinner, reset } = flowControls;
  const [matchPointConfirm, setMatchPointConfirm] = useState<MatchPointConfirmState>({
    isOpen: false,
    winnerSide: null,
  });

  const cancelAnnotation = useCallback(() => {
    reset('player1');
    state.close();
  }, [reset, state]);

  const serve = useScoringServeCallbacks({ state, handlers, flowControls, disabled, serveStep, onServeAction });

  const proceedAfterWhereWinner = useCallback((where: WhereWinner) => {
    if (where === 'devolvendo') {
      const receiver = currentServer === 'player1' ? 'player2' : 'player1';
      setWinner(receiver);
      setStep('details');
      state.open('point-details', { winner: receiver });
      return;
    }
    if (where === 'sacando') {
      const server = currentServer;
      setWinner(server);
      setStep('details');
      state.open('point-details', { winner: server });
      return;
    }
    setStep('select-winner');
  }, [currentServer, setStep, setWinner, state]);

  const selectDoublesFormation = useCallback((formation: DoublesFormation) => {
    setDoublesFormation(formation);
    setStep('where-winner');
  }, [setDoublesFormation, setStep]);

  const selectWhereWinner = useCallback((where: WhereWinner) => {
    setWhereWinner(where);
    proceedAfterWhereWinner(where);
  }, [proceedAfterWhereWinner, setWhereWinner]);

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

  const selectWinnerFromCard = useCallback((side: 'player1' | 'player2') => {
    if (disabled || flow.step !== 'select-winner') return;

    // S4a: Se é match point, abre modal de confirmação antes de prosseguir
    if (isMatchPoint && effectiveScoreState && matchFormat) {
      const isEnding = isMatchEndingPoint(effectiveScoreState, side, matchFormat);
      if (isEnding) {
        openMatchPointConfirm(side);
        return;
      }
    }

    setWinner(side);
    setStep('details');
    state.open('point-details', { winner: side });
  }, [disabled, flow.step, setStep, setWinner, state, isMatchPoint, effectiveScoreState, matchFormat, openMatchPointConfirm]);

  return {
    cancelAnnotation,
    ...serve,
    selectWhereWinner,
    selectDoublesFormation,
    selectWinnerFromCard,
    matchPointConfirm,
    closeMatchPointConfirm,
    confirmMatchPoint,
  };
}
