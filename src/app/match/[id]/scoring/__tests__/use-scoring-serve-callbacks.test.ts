/** @jest-environment jsdom */
import { act, renderHook } from '@testing-library/react';
import { useScoringServeCallbacks } from '../use-scoring-serve-callbacks';
import type { HowPointEnded } from '@/components/scoring/usePointAnnotationFlow';

function makeParams(courtZone: { x: number; y: number; side: 'server' | 'receiver' } | null = null) {
  const setStep = jest.fn();
  const setHowEnded = jest.fn();
  const setCourtZone = jest.fn();
  const reset = jest.fn();
  const onServeAction = jest.fn();
  const requestServeConfirm = jest.fn(() => false);
  return {
    setStep,
    setHowEnded,
    setCourtZone,
    onServeAction,
    requestServeConfirm,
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
        setCourtZone,
        reset,
        flow: { courtZone },
      } as any,
      onServeAction,
      requestServeConfirm,
      disabled: false,
      serveStep: 'first' as const,
    },
  };
}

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

  it('encaminha o courtZone (pique) do flow em ACE e falta de saque', () => {
    const zone = { x: 22, y: 66, side: 'receiver' as const };
    const { params, onServeAction } = makeParams(zone);
    const { result } = renderHook(() => useScoringServeCallbacks(params));

    act(() => result.current.selectHowEnded('ACE'));
    expect(onServeAction).toHaveBeenCalledWith('ace', zone);

    act(() => result.current.selectHowEnded('SERVE_FAULT'));
    expect(onServeAction).toHaveBeenLastCalledWith('out', zone);
  });

  it('confirmAce/confirmServeFault levam o courtZone para o confirmador de match point', () => {
    const zone = { x: 5, y: 95, side: 'server' as const };
    const { params, requestServeConfirm } = makeParams(zone);
    const { result } = renderHook(() => useScoringServeCallbacks(params));

    act(() => result.current.confirmAce('SLICE', 'T'));
    expect(requestServeConfirm).toHaveBeenCalledWith({ kind: 'ace', mode: 'details', effect: 'SLICE', direction: 'T', courtZone: zone });
    expect(params.handlers.confirmServerEffect).toHaveBeenCalledWith('SLICE', 'T', zone);

    act(() => result.current.confirmServeFault('FLAT', 'WIDE'));
    expect(requestServeConfirm).toHaveBeenLastCalledWith({ kind: 'double-fault', mode: 'details', effect: 'FLAT', direction: 'WIDE', courtZone: zone });
    expect(params.handlers.confirmServeError).toHaveBeenCalledWith('FLAT', 'WIDE', zone);
  });

  it('overrideCourtZone=null ignora courtZone residual e cancelServe limpa courtZone', () => {
    const stale = { x: 10, y: 10, side: 'receiver' as const };
    const { params, onServeAction, setCourtZone } = makeParams(stale);
    const { result } = renderHook(() => useScoringServeCallbacks(params));

    act(() => result.current.selectHowEnded('ACE', null));
    expect(onServeAction).toHaveBeenCalledWith('ace', undefined);

    act(() => result.current.cancelServe());
    expect(setCourtZone).toHaveBeenCalledWith(null);
  });
});
