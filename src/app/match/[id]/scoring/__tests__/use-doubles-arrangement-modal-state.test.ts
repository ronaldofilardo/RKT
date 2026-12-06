/** @jest-environment jsdom */
import { act, renderHook } from '@testing-library/react';
import { useDoublesArrangementModalState } from '../use-doubles-arrangement-modal-state';

const doublesMatch = {
  id: 'match-1',
  matchType: 'DOUBLES',
  format: 'BEST_OF_3',
  player1: { id: 'p1', name: 'Ana' },
  player1Partner: { id: 'p1p', name: 'Bia' },
  player2: { id: 'p2', name: 'Carla' },
  player2Partner: { id: 'p2p', name: 'Dani' },
} as any;

const makeDerived = (
  sets: Array<{ player1: number; player2: number }>,
  isFinished = false,
) => ({
  isFinished,
  effectiveScoreState: {
    sets,
    setsWon: { player1: sets.length - 1, player2: 0 },
    currentGame: { player1: 0, player2: 0, secondServe: false },
  },
}) as any;

describe('useDoublesArrangementModalState', () => {
  it('reabre ao fechar Set 1 novamente após Undo e reanotação do ponto', () => {
    const set2Start = makeDerived([{ player1: 6, player2: 4 }, { player1: 0, player2: 0 }]);
    const set1End = makeDerived([{ player1: 5, player2: 4 }]);

    const { result, rerender } = renderHook(
      ({ derived, nonce }) =>
        useDoublesArrangementModalState(doublesMatch, derived, null, false, nonce),
      { initialProps: { derived: set2Start, nonce: 0 } },
    );

    expect(result.current.isModalOpen).toBe(true);
    act(() => result.current.closeArrangement());
    expect(result.current.isModalOpen).toBe(false);

    rerender({ derived: set1End, nonce: 0 });
    expect(result.current.isModalOpen).toBe(false);

    rerender({ derived: set2Start, nonce: 0 });
    expect(result.current.isModalOpen).toBe(true);
  });

  it('reabre após confirmar Editar Placar em duplas mesmo no meio do set', () => {
    const midSet = makeDerived([{ player1: 2, player2: 1 }]);
    const { result, rerender } = renderHook(
      ({ derived, nonce }) =>
        useDoublesArrangementModalState(doublesMatch, derived, null, false, nonce),
      { initialProps: { derived: midSet, nonce: 0 } },
    );

    expect(result.current.isModalOpen).toBe(false);
    rerender({ derived: midSet, nonce: 1 });
    expect(result.current.isModalOpen).toBe(true);
  });

  it('não abre após Editar Placar quando a partida foi finalizada', () => {
    const finished = makeDerived([{ player1: 6, player2: 4 }, { player1: 6, player2: 3 }], true);
    const { result, rerender } = renderHook(
      ({ derived, nonce }) =>
        useDoublesArrangementModalState(doublesMatch, derived, null, false, nonce),
      { initialProps: { derived: finished, nonce: 0 } },
    );

    rerender({ derived: finished, nonce: 1 });
    expect(result.current.isModalOpen).toBe(false);
  });
});
