/** @jest-environment jsdom */
import { act, renderHook } from '@testing-library/react';
import { useScoringServeCallbacks } from '../use-scoring-serve-callbacks';
import type { HowPointEnded } from '@/components/scoring/usePointAnnotationFlow';

const makeParams = () => {
  const setStep = jest.fn();
  const setHowEnded = jest.fn();
  const reset = jest.fn();
  return {
    setStep,
    setHowEnded,
    params: {
      state: {
        match: { id: 'm1', matchType: 'DOUBLES', initialServerId: 'p1', state: 'IN_PROGRESS' },
        open: jest.fn(),
      } as any,
      handlers: {
        recordAceDirectly: jest.fn(),
        recordDirectServeError: jest.fn(),
        confirmServerEffect: jest.fn(),
        startServeErrorDetails: jest.fn(),
        confirmServeError: jest.fn(),
      } as any,
      flowControls: {
        setStep,
        setHowEnded,
        reset,
      } as any,
      disabled: false,
      serveStep: 'first' as const,
    },
  };
};

describe('useScoringServeCallbacks', () => {
  it.each<HowPointEnded>(['WINNER', 'ERRO_FORCADO', 'ERRO_NAO_FORCADO'])(
    'em duplas ao selecionar %s vai direto para where-winner sem etapa de formação',
    (option) => {
      const { params, setStep, setHowEnded } = makeParams();
      const { result } = renderHook(() => useScoringServeCallbacks(params));

      act(() => result.current.selectHowEnded(option));

      expect(setHowEnded).toHaveBeenCalledWith(option);
      expect(setStep).toHaveBeenCalledWith('where-winner');
    },
  );
});
