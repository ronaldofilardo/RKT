/**
 * @jest-environment jsdom
 */
import { act, renderHook } from '@testing-library/react';
import { useServeMatchPointConfirm } from '../use-serve-match-point-confirm';
import type { ScoringState } from '@/core/scoring/types';

const matchPointState = {
  sets: [{ player1: 6, player2: 4, isTiebreak: false, tiebreakScore: null }, { player1: 5, player2: 4, isTiebreak: false, tiebreakScore: null }],
  currentGame: { player1: 3, player2: 0, isDeuce: false, advantage: null, secondServe: false },
  server: 'player1',
  setsWon: { player1: 1, player2: 0 },
  isFinished: false,
  winner: null,
  startedAt: 1,
} as unknown as ScoringState;

function makeSetup(serveStep: 'first' | 'second', server: 'player1' | 'player2' = 'player1') {
  const handlers = {
    recordAceDirectly: jest.fn(),
    confirmServerEffect: jest.fn(),
    recordDirectServeError: jest.fn(),
    confirmServeError: jest.fn(),
    dismissServeErrorDetails: jest.fn(),
  };
  const match = { format: 'BEST_OF_3', player1: { name: 'Ana' }, player2: { name: 'Bia' } } as never;
  const effectiveScoreState = { ...matchPointState, server } as ScoringState;
  const hook = renderHook(() => useServeMatchPointConfirm({ match, effectiveScoreState, serveStep, handlers }));
  return { ...hook, handlers };
}

describe('useServeMatchPointConfirm', () => {
  it('intercepta Ace em Match Point, permite cancelar e confirmar', () => {
    const { result, handlers } = makeSetup('first', 'player1');
    act(() => {
      expect(result.current.requestConfirm({ kind: 'ace', mode: 'direct' })).toBe(true);
    });
    expect(result.current.serveMatchPointModal).toMatchObject({ isOpen: true, winnerName: 'Ana' });
    act(() => result.current.serveMatchPointModal.onCancel());
    expect(result.current.serveMatchPointModal.isOpen).toBe(false);
    expect(handlers.recordAceDirectly).not.toHaveBeenCalled();

    act(() => {
      result.current.requestConfirm({ kind: 'ace', mode: 'details', effect: 'SLICE', direction: 'T' });
    });
    act(() => result.current.serveMatchPointModal.onConfirm());
    expect(handlers.confirmServerEffect).toHaveBeenCalledWith('SLICE', 'T', undefined);
  });

  it('preserva o courtZone (pique da bola) até a confirmação do Match Point', () => {
    const { result, handlers } = makeSetup('first', 'player1');
    const zone = { x: 30, y: 60, side: 'receiver' as const };
    act(() => {
      expect(result.current.requestConfirm({ kind: 'ace', mode: 'details', effect: 'SLICE', direction: 'T', courtZone: zone })).toBe(true);
    });
    act(() => result.current.serveMatchPointModal.onConfirm());
    expect(handlers.confirmServerEffect).toHaveBeenCalledWith('SLICE', 'T', zone);
  });

  it('intercepta Dupla Falta no 2º saque em Match Point e preserva detalhes', () => {
    const { result, handlers } = makeSetup('second', 'player2');
    act(() => {
      expect(result.current.requestConfirm({ kind: 'double-fault', mode: 'details', effect: 'FLAT', direction: 'WIDE' })).toBe(true);
    });
    expect(result.current.serveMatchPointModal).toMatchObject({ isOpen: true, winnerName: 'Ana' });
    act(() => result.current.serveMatchPointModal.onConfirm());
    expect(handlers.confirmServeError).toHaveBeenCalledWith('FLAT', 'WIDE', undefined);
  });

  it('não intercepta falta de 1º saque', () => {
    const { result } = makeSetup('first', 'player2');
    expect(result.current.requestConfirm({ kind: 'double-fault', mode: 'direct', errorType: 'out' })).toBe(false);
  });
});
