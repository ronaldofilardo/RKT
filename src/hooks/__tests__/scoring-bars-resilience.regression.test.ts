/**
 * @jest-environment jsdom
 */
import { createPointProcessorService } from '../useScoringHandlers.point-processor.service';
import { createConfirmPointDetails } from '../point-processor.details.logic';
import { createUndoLastPoint } from '../undo-redo-undo.logic';
import { applyEditScoreStateAndCleanup } from '../edit-score-apply.logic';
import type { ScoringState } from '@/core/scoring/types';

function makeState(): ScoringState {
  return {
    sets: [{ player1: 2, player2: 1, isTiebreak: false, tiebreakScore: null }],
    currentGame: { player1: 0, player2: 0, isDeuce: false, advantage: null, secondServe: false },
    server: 'player1',
    isFinished: false,
    winner: null,
    setsWon: { player1: 0, player2: 0 },
    startedAt: 1000,
    secondServe: false,
  };
}

describe('Onda 11 — Resiliência de hooks de scoring', () => {
  it('applyPoint com match.state FINISHED chama fetchMatch(true)', async () => {
    const fetchMatch = jest.fn().mockResolvedValue(undefined);
    const setShowFinishedBanner = jest.fn();
    const service = createPointProcessorService({
      match: { id: 'm1', state: 'FINISHED', player1: { id: 'p1', name: 'A' }, player2: { id: 'p2', name: 'B' } },
      isOnline: true,
      enqueue: jest.fn(),
      engineRef: { current: { getState: () => makeState() } },
      tokenRef: { current: 'tok' },
      modalParamsRef: { current: {} },
      pointSequenceRef: { current: 1 },
      matchVersionRef: { current: 1 },
      lastPointLogIdRef: { current: null },
      isProcessingRef: { current: false },
      serveErrorState: { serveStep: 'none', firstServeError: null },
      serverHelpers: { getServerId: () => 'p1' },
      pointSync: { syncPointToServer: jest.fn(), queuePointForOffline: jest.fn() },
      closeAll: jest.fn(),
      setScoreState: jest.fn(),
      setPointsHistory: jest.fn(),
      setMatch: jest.fn(),
      setShowFinishedBanner,
      setError: jest.fn(),
      fetchMatch,
      uploadAudioNote: jest.fn(),
      clearFirstServeError: jest.fn(),
      setServeStep: jest.fn(),
    } as unknown as Parameters<typeof createPointProcessorService>[0]);

    await service.applyPoint({ winnerId: 'p1', type: 'WINNER', serverId: 'p1', timestamp: 1 });

    expect(setShowFinishedBanner).toHaveBeenCalledWith(true);
    expect(fetchMatch).toHaveBeenCalledWith(true);
  });

  it('confirmPointDetails sem winner reporta erro via setError', () => {
    const setError = jest.fn();
    const applyPoint = jest.fn();
    const confirm = createConfirmPointDetails({
      match: { id: 'm1', player1: { id: 'p1', name: 'A' }, player2: { id: 'p2', name: 'B' } },
      modalParamsRef: { current: {} },
      serveErrorState: { serveStep: 'none', firstServeError: null },
      serverHelpers: { getServerId: () => 'p1' },
      closeAll: jest.fn(),
      isProcessingRef: { current: false },
      applyPoint,
      clearFirstServeError: jest.fn(),
      setServeStep: jest.fn(),
      uploadAudioNote: jest.fn(),
      tokenRef: { current: 'tok' },
      setError,
    } as unknown as Parameters<typeof createConfirmPointDetails>[0]);

    confirm({ vencedor: 'sacador', situacao: 'sacando', tipo: 'winner', golpe: 'forehand' });

    expect(setError).toHaveBeenCalledWith(expect.stringMatching(/vencedor/i));
    expect(applyPoint).not.toHaveBeenCalled();
  });

  it('undoLastPoint falhando na rede chama onProcessingSettled sem chamar onUndoComplete', async () => {
    const onUndoComplete = jest.fn();
    const onProcessingSettled = jest.fn();
    const isProcessingRef = { current: false };
    const undo = createUndoLastPoint({
      engineRef: { current: { undoLastPoint: () => ({ point: {} }), getState: () => makeState() } },
      isProcessingRef,
      debounceTimerRef: { current: null },
      lastPointLogIdRef: { current: 'log1' },
      pointSequenceRef: { current: 5 },
      setScoreState: jest.fn(),
      setPointsHistory: jest.fn(),
      persistState: jest.fn().mockResolvedValue({ success: false, needsResync: false }),
      closeAll: jest.fn(),
      clearFirstServeError: jest.fn(),
      setServeStep: jest.fn(),
      closeServeErrorModal: jest.fn(),
      onUndoComplete,
      onProcessingSettled,
      open: jest.fn(),
    } as unknown as Parameters<typeof createUndoLastPoint>[0]);

    await undo();

    expect(isProcessingRef.current).toBe(false);
    expect(onProcessingSettled).toHaveBeenCalledTimes(1);
    expect(onUndoComplete).not.toHaveBeenCalled();
  });

  it('applyEditScoreStateAndCleanup limpa pointsHistory após loadState', async () => {
    const setPointsHistory = jest.fn();
    const newState = makeState();
    await applyEditScoreStateAndCleanup(newState, {
      engineRef: { current: { loadState: jest.fn() } },
      setScoreState: jest.fn(),
      setPointsHistory,
      ctx: { clearPendingEdit: jest.fn(), clearQueueForMatch: jest.fn(), closeAll: jest.fn(), close: jest.fn() },
      matchId: 'm1',
      setSuspendedSession: jest.fn(),
      abandonCurrentSession: jest.fn(),
      setSessionActive: jest.fn(),
    } as unknown as Parameters<typeof applyEditScoreStateAndCleanup>[1]);

    expect(setPointsHistory).toHaveBeenCalledWith([]);
  });
});
