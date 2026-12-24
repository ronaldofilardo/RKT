/**
 * @jest-environment jsdom
 */
import { createPointSyncService } from '../useScoringHandlers.point-sync';
import { createSyncPointFlow } from '../point-processor.sync.logic';
import type { PointFlow } from '@/core/scoring/types';

const sampleFlow: PointFlow = {
  winnerId: 'p1',
  type: 'WINNER',
  serverId: 'p1',
  timestamp: 1000,
};

describe('point-sync — timeout/abort sem retry imediato duplo', () => {
  afterEach(() => {
    delete (global as { fetch?: unknown }).fetch;
  });

  it('retorna skipImmediateRetry=true em AbortError', async () => {
    const abortErr = new Error('The operation was aborted.');
    abortErr.name = 'AbortError';
    global.fetch = jest.fn().mockRejectedValueOnce(abortErr);

    const setError = jest.fn();
    const service = createPointSyncService({
      matchId: 'm1',
      match: { id: 'm1' },
      tokenRef: { current: 'tok' },
      pointSequenceRef: { current: 0 },
      setError,
    });

    const result = await service.syncPointToServer(sampleFlow, 1, 'evt-1');
    expect(result).toEqual({ success: false, needsResync: true, skipImmediateRetry: true });
    expect(global.fetch).toHaveBeenCalledTimes(1);
  });

  it('enfileira offline sem chamar retry imediato quando skipImmediateRetry=true', async () => {
    const syncPointToServer = jest.fn().mockResolvedValue({
      success: false,
      needsResync: true,
      skipImmediateRetry: true,
    });
    const queuePointForOffline = jest.fn().mockResolvedValue({ id: 'q1' });
    const setError = jest.fn();
    const syncFlow = createSyncPointFlow({
      isOnline: true,
      pointSync: { syncPointToServer, queuePointForOffline },
      enqueue: jest.fn(),
      fetchMatch: jest.fn(),
      setError,
      pointSequenceRef: { current: 1 },
      applySuccessResult: jest.fn(),
      setShowFinishedBanner: jest.fn(),
    });

    const out = await syncFlow(sampleFlow, 2);
    expect(out).toEqual({ handled: false });
    expect(syncPointToServer).toHaveBeenCalledTimes(1);
    expect(queuePointForOffline).toHaveBeenCalledTimes(1);
    expect(setError).toHaveBeenCalledWith(
      'Falha ao sincronizar com o servidor — o ponto foi salvo neste dispositivo e será reenviado automaticamente.',
    );
  });
});
