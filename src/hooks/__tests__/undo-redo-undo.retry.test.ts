import { validateTransitionState } from '@/services/matchValidator';
import { createUndoLastPoint } from '../undo-redo-undo.logic';
import type { ScoringState } from '@/core/scoring/types';

function makeScoringState(isFinished = false): ScoringState {
  return {
    sets: [{ player1: 1, player2: 0, isTiebreak: false, tiebreakScore: null }],
    currentGame: { player1: 0, player2: 0, isDeuce: false, advantage: null, secondServe: false },
    server: 'player1',
    isFinished,
    winner: null,
    setsWon: { player1: 0, player2: 0 },
    startedAt: 1,
    secondServe: false,
  };
}

describe('Onda 2 Fatia 5 — matchValidator e undo-retry', () => {
  it('validateTransitionState bloqueia IN_PROGRESS -> FINISHED inválido mesmo quando isUndo=true', () => {
    const res = validateTransitionState(
      { state: 'IN_PROGRESS', matchType: 'SINGLES', format: 'BEST_OF_3', initialServerId: 'p1' },
      'FINISHED',
      makeScoringState(false),
      { isUndo: true },
    );
    expect(res.valid).toBe(false);
    expect(res.error).toContain('CANNOT_FINISH');
  });

  it('undo-retry só limpa refs e chama onUndoComplete quando retryResult.success === true', async () => {
    const undoneState = makeScoringState(false);
    const persistState = jest
      .fn()
      .mockResolvedValueOnce({ success: false, needsResync: true })
      .mockResolvedValueOnce({ success: false });
    const lastPointLogIdRef = { current: 'pl-9' as string | null };
    const pointSequenceRef = { current: 5 };
    const closeAll = jest.fn();
    const onUndoComplete = jest.fn();

    const undo = createUndoLastPoint({
      engineRef: { current: { undoLastPoint: () => true, getState: () => undoneState } as any },
      isProcessingRef: { current: false },
      debounceTimerRef: { current: null },
      lastPointLogIdRef,
      pointSequenceRef,
      setScoreState: jest.fn(),
      setPointsHistory: jest.fn(),
      persistState,
      closeAll,
      clearFirstServeError: jest.fn(),
      setServeStep: jest.fn(),
      closeServeErrorModal: jest.fn(),
      onUndoComplete,
    });

    await undo();
    expect(lastPointLogIdRef.current).toBe('pl-9');
    expect(pointSequenceRef.current).toBe(5);
    expect(onUndoComplete).not.toHaveBeenCalled();

    persistState.mockResolvedValueOnce({ success: false, needsResync: true }).mockResolvedValueOnce({ success: true });
    await undo();
    expect(lastPointLogIdRef.current).toBeNull();
    expect(pointSequenceRef.current).toBe(4);
    expect(closeAll).toHaveBeenCalledTimes(1);
    expect(onUndoComplete).toHaveBeenCalledTimes(1);
  });
});
