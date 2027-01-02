/** @jest-environment jsdom */
import { act, renderHook } from '@testing-library/react';
import { usePiquePopupFlow } from '../use-pique-popup-flow';
import type { HowPointEnded } from '@/components/scoring/usePointAnnotationFlow';
import type { ServeInlineControlsProps } from '@/components/scoring/serve-inline.types';
import type { ScoringAnnotationFlow } from '../use-scoring-annotation-flow';

const sampleZone = { x: 40, y: 70, side: 'receiver' as const };

function makeDeps(overrides: {
  piqueEnabled?: boolean;
  openAction?: ServeInlineControlsProps['openAction'];
  aceDetailsEnabled?: boolean;
  dfDetailsEnabled?: boolean;
  serveStep?: 'none' | 'first' | 'second';
} = {}) {
  const selectHowEnded = jest.fn();
  const setCourtZone = jest.fn();
  const setErrorOutcome = jest.fn();
  const cancelServe = jest.fn();
  const onAction = jest.fn();
  const onCancel = jest.fn();

  const annotation = {
    flow: { step: 'how-ended', howEnded: null, whereWinner: null, winner: 'player1', courtZone: null, errorOutcome: null },
    scoreState: null, serveStep: overrides.serveStep ?? 'none', disabled: false, isActive: true, isDetails: false,
    selectHowEnded, setCourtZone, setErrorOutcome, cancelServe,
  } as unknown as ScoringAnnotationFlow;
  const serveControls: ServeInlineControlsProps = {
    step: 'first', disabled: false, processing: false, openAction: overrides.openAction ?? null,
    onAction, onConfirm: jest.fn(), onCancel,
  };
  return {
    selectHowEnded, setCourtZone, setErrorOutcome, cancelServe, onAction, onCancel,
    params: {
      piqueEnabled: overrides.piqueEnabled ?? true, annotation, serveControls,
      aceDetailsEnabled: overrides.aceDetailsEnabled ?? false, dfDetailsEnabled: overrides.dfDetailsEnabled ?? false,
      currentServer: 'player1' as const,
    },
  };
}

describe('usePiquePopupFlow', () => {
  it('com piqueEnabled=false encaminha ACE, falta e rally direto sem abrir popup', () => {
    const { params, selectHowEnded, onAction } = makeDeps({ piqueEnabled: false });
    const { result } = renderHook(() => usePiquePopupFlow(params));

    act(() => result.current.onSelectHowEnded('WINNER'));
    act(() => result.current.onSelectFault('out'));

    expect(result.current.isOpen).toBe(false);
    expect(selectHowEnded).toHaveBeenCalledWith('WINNER');
    expect(onAction).toHaveBeenCalledWith('out', undefined);
  });

  it.each<HowPointEnded>(['WINNER', 'ERRO_FORCADO', 'ERRO_NAO_FORCADO'])(
    'com piqueEnabled=true abre popup para %s antes de definir o vencedor e grava zone ao registrar',
    (option) => {
      const { params, selectHowEnded, setCourtZone } = makeDeps();
      const { result } = renderHook(() => usePiquePopupFlow(params));

      act(() => result.current.onSelectHowEnded(option));
      expect(result.current.isOpen).toBe(true);
      expect(result.current.initialSide).toBe('receiver');
      expect(result.current.allowInvertSide).toBe(true);
      expect(selectHowEnded).not.toHaveBeenCalled();

      act(() => result.current.onRegister(sampleZone));
      expect(result.current.isOpen).toBe(false);
      expect(setCourtZone).toHaveBeenCalledWith(sampleZone);
      expect(selectHowEnded).toHaveBeenCalledWith(option);
    },
  );

  it('com piqueEnabled=true abre popup para ACE e encaminha zone ao registrar', () => {
    const { params, selectHowEnded, setCourtZone } = makeDeps({ aceDetailsEnabled: true });
    const { result } = renderHook(() => usePiquePopupFlow(params));

    act(() => result.current.onSelectHowEnded('ACE'));
    expect(result.current.isOpen).toBe(true);

    act(() => result.current.onRegister(sampleZone));
    expect(result.current.isOpen).toBe(false);
    expect(setCourtZone).toHaveBeenCalledWith(sampleZone);
    expect(selectHowEnded).toHaveBeenCalledWith('ACE', sampleZone, undefined);
  });

  it.each<['first' | 'second']>([['first'], ['second']])(
    'com piqueEnabled=true abre popup para out (%s saque) em receiver e encaminha zone ao registrar',
    (serveStep) => {
      const { params, onAction, setCourtZone } = makeDeps({ serveStep, dfDetailsEnabled: true });
      const { result } = renderHook(() => usePiquePopupFlow(params));

      act(() => result.current.onSelectFault('out'));
      expect(result.current.isOpen).toBe(true);
      expect(result.current.initialSide).toBe('receiver');
      expect(result.current.allowInvertSide).toBe(false);
      expect(onAction).not.toHaveBeenCalled();

      act(() => result.current.onRegister(sampleZone, { effect: 'flat', direction: 'aberto', serveCourtSide: 'ad' }));
      expect(result.current.isOpen).toBe(false);
      expect(setCourtZone).toHaveBeenCalledWith(sampleZone);
      expect(onAction).toHaveBeenCalledWith('out', sampleZone, { effect: 'flat', direction: 'aberto', courtSide: 'ad' });
    },
  );

  it.each<['first' | 'second']>([['first'], ['second']])(
    'com piqueEnabled=true NÃO abre popup para net (%s saque) e encaminha direto',
    (serveStep) => {
      const { params, onAction } = makeDeps({ serveStep, dfDetailsEnabled: true });
      const { result } = renderHook(() => usePiquePopupFlow(params));

      act(() => result.current.onSelectFault('net'));
      expect(result.current.isOpen).toBe(false);
      expect(onAction).toHaveBeenCalledWith('net', undefined);
    },
  );

  it('repassa errorOutcome=net e zone=null ao registrar ERRO_NAO_FORCADO na rede', () => {
    const { params, setCourtZone, setErrorOutcome, selectHowEnded } = makeDeps();
    const { result } = renderHook(() => usePiquePopupFlow(params));

    act(() => result.current.onSelectHowEnded('ERRO_NAO_FORCADO'));
    act(() => result.current.onRegister(null, { errorOutcome: 'net' }));

    expect(setErrorOutcome).toHaveBeenCalledWith('net');
    expect(setCourtZone).toHaveBeenCalledWith(null);
    expect(selectHowEnded).toHaveBeenCalledWith('ERRO_NAO_FORCADO');
  });

  it('fecha painel inline já aberto ao clicar na mesma ação sem reabrir popup', () => {
    const { params, onCancel, cancelServe } = makeDeps({ openAction: 'out' });
    const { result } = renderHook(() => usePiquePopupFlow(params));

    act(() => result.current.onSelectFault('out'));
    expect(result.current.isOpen).toBe(false);
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(cancelServe).toHaveBeenCalledTimes(1);
  });

  it('onCancel fecha o popup sem registrar ponto ou falta', () => {
    const { params, selectHowEnded, onAction } = makeDeps();
    const { result } = renderHook(() => usePiquePopupFlow(params));

    act(() => result.current.onSelectHowEnded('ACE'));
    act(() => result.current.onCancel());

    expect(result.current.isOpen).toBe(false);
    expect(selectHowEnded).not.toHaveBeenCalled();
    expect(onAction).not.toHaveBeenCalled();
  });
});
