/** @jest-environment jsdom */
import { act, renderHook } from '@testing-library/react';
import { usePiquePopupFlow } from '../use-pique-popup-flow';
import type { ScoringAnnotationFlow } from '../use-scoring-annotation-flow';

function makeAnnotation(overrides: Partial<ScoringAnnotationFlow['flow']> = {}) {
  const selectHowEnded = jest.fn();
  const selectWhereWinner = jest.fn();
  const selectWinnerFromCard = jest.fn();
  const setCourtZone = jest.fn();
  const annotation = {
    flow: { step: 'where-winner', howEnded: 'WINNER', whereWinner: null, winner: 'player1', courtZone: null, ...overrides },
    scoreState: null,
    serveStep: 'none',
    hasFirstServeError: false,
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

describe('usePiquePopupFlow — novo fluxo (1º saque + Winner/EF/ENF imediato)', () => {
  it('onSelectWhereWinner e onSelectWinnerFromCard delegam direto sem reabrir popup', () => {
    const { annotation, selectWhereWinner, selectWinnerFromCard } = makeAnnotation();
    const { result } = renderHook(() => usePiquePopupFlow({ piqueEnabled: true, annotation, currentServer: 'player1' }));

    act(() => result.current.onSelectWhereWinner('devolvendo'));
    expect(result.current.isOpen).toBe(false);
    expect(selectWhereWinner).toHaveBeenCalledWith('devolvendo');

    act(() => result.current.onSelectWinnerFromCard('player2'));
    expect(result.current.isOpen).toBe(false);
    expect(selectWinnerFromCard).toHaveBeenCalledWith('player2');
  });

  it('ACE desabilita allowInvertSide', () => {
    const { annotation } = makeAnnotation({ step: 'how-ended', howEnded: null });
    const { result } = renderHook(() => usePiquePopupFlow({ piqueEnabled: true, annotation, currentServer: 'player1' }));

    act(() => result.current.onSelectHowEnded('ACE'));
    expect(result.current.isOpen).toBe(true);
    expect(result.current.allowInvertSide).toBe(false);
  });

  it('1º saque OUT abre em receiver com OUT 1º e NET não abre popup (delega direto)', () => {
    const { annotation } = makeAnnotation({ step: 'how-ended', howEnded: null });
    const onAction = jest.fn();
    const serveControls = { step: 'first', disabled: false, processing: false, openAction: null, onAction, onConfirm: jest.fn(), onCancel: jest.fn() } as never;
    const { result } = renderHook(() => usePiquePopupFlow({ piqueEnabled: true, annotation, serveControls, currentServer: 'player1' }));

    act(() => result.current.onSelectFault('out'));
    expect(result.current.isOpen).toBe(true);
    expect(result.current.initialSide).toBe('receiver');
    expect(result.current.actionLabel).toBe('OUT 1º');

    act(() => result.current.onCancel());
    act(() => result.current.onSelectFault('net'));
    expect(result.current.isOpen).toBe(false);
    expect(onAction).toHaveBeenCalledWith('net', undefined);
  });

  it('limpa popup quando scoreState muda', () => {
    const base = makeAnnotation({ step: 'how-ended', howEnded: null });
    const ann1 = { ...base.annotation, scoreState: { rev: 1 } } as unknown as ScoringAnnotationFlow;
    const ann2 = { ...base.annotation, scoreState: { rev: 2 } } as unknown as ScoringAnnotationFlow;
    const hook = renderHook(
      ({ annotation }) => usePiquePopupFlow({ piqueEnabled: true, annotation, currentServer: 'player1' }),
      { initialProps: { annotation: ann1 } },
    );

    act(() => hook.result.current.onSelectHowEnded('WINNER'));
    expect(hook.result.current.isOpen).toBe(true);

    hook.rerender({ annotation: ann2 });
    expect(hook.result.current.isOpen).toBe(false);
  });
});
