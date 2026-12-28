/** @jest-environment jsdom */
import { act, renderHook } from '@testing-library/react';
import { usePiquePopupFlow } from '../use-pique-popup-flow';
import type { ScoringAnnotationFlow } from '../use-scoring-annotation-flow';

const sampleZone = { x: 40, y: 70, side: 'server' as const };

function makeAnnotation(overrides: Partial<ScoringAnnotationFlow['flow']> = {}) {
  const selectHowEnded = jest.fn();
  const selectWhereWinner = jest.fn();
  const selectWinnerFromCard = jest.fn();
  const setCourtZone = jest.fn();
  const annotation = {
    flow: { step: 'where-winner', howEnded: 'WINNER', whereWinner: null, winner: 'player1', courtZone: null, ...overrides },
    scoreState: null,
    serveStep: 'none',
    disabled: false,
    isActive: true,
    isDetails: false,
    selectHowEnded,
    selectWhereWinner,
    selectWinnerFromCard,
    setCourtZone,
    cancelServe: jest.fn(),
  } as unknown as ScoringAnnotationFlow;
  return { annotation, selectHowEnded, selectWhereWinner, selectWinnerFromCard, setCourtZone };
}

describe('usePiquePopupFlow — Opção A (rally após definir vencedor)', () => {
  it('sacando/devolvendo abrem popup com lado correto e gravam courtZone antes de avançar', () => {
    const { annotation, selectWhereWinner, setCourtZone } = makeAnnotation({ howEnded: 'WINNER' });
    const { result } = renderHook(() => usePiquePopupFlow({ piqueEnabled: true, annotation, currentServer: 'player1' }));

    act(() => result.current.onSelectWhereWinner('devolvendo'));
    expect(result.current.isOpen).toBe(true);
    expect(result.current.initialSide).toBe('server');
    expect(result.current.actionLabel).toBe('Winner');
    expect(result.current.allowInvertSide).toBe(true);

    act(() => result.current.onRegister(sampleZone));
    expect(setCourtZone).toHaveBeenCalledWith(sampleZone);
    expect(selectWhereWinner).toHaveBeenCalledWith('devolvendo');
  });

  it('fundo/voleio/passando delegam sem abrir popup antes da escolha do card', () => {
    const { annotation, selectWhereWinner } = makeAnnotation();
    const { result } = renderHook(() => usePiquePopupFlow({ piqueEnabled: true, annotation, currentServer: 'player1' }));

    act(() => result.current.onSelectWhereWinner('fundo'));
    expect(result.current.isOpen).toBe(false);
    expect(selectWhereWinner).toHaveBeenCalledWith('fundo');
  });

  it('ENF com vencedor=sacador abre popup na própria metade (server)', () => {
    const { annotation, selectWinnerFromCard, setCourtZone } = makeAnnotation({
      step: 'select-winner', howEnded: 'ERRO_NAO_FORCADO', whereWinner: 'fundo',
    });
    const { result } = renderHook(() => usePiquePopupFlow({ piqueEnabled: true, annotation, currentServer: 'player1' }));

    act(() => result.current.onSelectWinnerFromCard('player1'));
    expect(result.current.isOpen).toBe(true);
    expect(result.current.initialSide).toBe('server');

    act(() => result.current.onRegister(sampleZone));
    expect(setCourtZone).toHaveBeenCalledWith(sampleZone);
    expect(selectWinnerFromCard).toHaveBeenCalledWith('player1');
  });

  it('ignora clique no card fora do step select-winner', () => {
    const { annotation, selectWinnerFromCard } = makeAnnotation({ step: 'where-winner' });
    const { result } = renderHook(() => usePiquePopupFlow({ piqueEnabled: true, annotation, currentServer: 'player1' }));

    act(() => result.current.onSelectWinnerFromCard('player2'));
    expect(result.current.isOpen).toBe(false);
    expect(selectWinnerFromCard).not.toHaveBeenCalled();
  });

  it('ACE desabilita allowInvertSide; falta de 1º saque não abre modal e 2º saque NET abre em server', () => {
    const first = makeAnnotation({ step: 'how-ended', howEnded: null });
    const onAction = jest.fn();
    const serveControls = { step: 'first', disabled: false, processing: false, openAction: null, onAction, onConfirm: jest.fn(), onCancel: jest.fn() } as never;
    const h1 = renderHook(() => usePiquePopupFlow({ piqueEnabled: true, annotation: first.annotation, serveControls, currentServer: 'player1' }));

    act(() => h1.result.current.onSelectHowEnded('ACE'));
    expect(h1.result.current.allowInvertSide).toBe(false);
    act(() => h1.result.current.onSelectFault('net'));
    expect(onAction).toHaveBeenCalledWith('net', undefined);

    const second = { ...first.annotation, hasFirstServeError: true } as unknown as ScoringAnnotationFlow;
    const h2 = renderHook(() => usePiquePopupFlow({ piqueEnabled: true, annotation: second, serveControls, currentServer: 'player1' }));
    act(() => h2.result.current.onSelectFault('net'));
    expect(h2.result.current.isOpen).toBe(true);
    expect(h2.result.current.initialSide).toBe('server');
    expect(h2.result.current.actionLabel).toBe('DF NET');
  });

  it('limpa popup de ACE quando scoreState muda', () => {
    const base = makeAnnotation({ step: 'how-ended', howEnded: null });
    const ann1 = { ...base.annotation, scoreState: { rev: 1 } } as unknown as ScoringAnnotationFlow;
    const ann2 = { ...base.annotation, scoreState: { rev: 2 } } as unknown as ScoringAnnotationFlow;
    const hook = renderHook(
      ({ annotation }) => usePiquePopupFlow({ piqueEnabled: true, annotation, currentServer: 'player1' }),
      { initialProps: { annotation: ann1 } },
    );

    act(() => hook.result.current.onSelectHowEnded('ACE'));
    expect(hook.result.current.isOpen).toBe(true);

    hook.rerender({ annotation: ann2 });
    expect(hook.result.current.isOpen).toBe(false);
  });
});
