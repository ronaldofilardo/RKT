/**
 * @jest-environment jsdom
 */
jest.mock('@/core/scoring/engine', () => {
  const make = () => ({
    getState: jest.fn().mockReturnValue({
      sets: [], currentGame: { player1: 0, player2: 0, isDeuce: false, advantage: null, secondServe: false },
      server: 'player1', isFinished: false, winner: null, setsWon: { player1: 0, player2: 0 }, startedAt: null, secondServe: false,
    }),
    applyPoint: jest.fn(), isFinished: jest.fn().mockReturnValue(false),
    getPointHistory: jest.fn().mockReturnValue([]), restorePointHistory: jest.fn(),
  });
  const MockEngine: any = jest.fn().mockImplementation(function (this: any) { Object.assign(this, make()); });
  MockEngine.fromSerialized = jest.fn(() => make());
  return { ScoringEngine: MockEngine };
});
jest.mock('@/lib/logger', () => ({ logger: { error: jest.fn(), warn: jest.fn(), log: jest.fn() } }));

import { renderHook } from '@testing-library/react';
import { act } from 'react';
import { useScoringHandlers } from '@/hooks/useScoringHandlers';
import type { ScoreboardUIState } from '@/hooks/useScoreboardUIState';

global.fetch = jest.fn();

const BASE_MATCH = {
  id: 'match-1', format: 'BEST_OF_3',
  player1: { id: 'p1', name: 'Player 1' }, player2: { id: 'p2', name: 'Player 2' },
  initialServerId: null as unknown as string, scoreState: null, state: 'SCHEDULED', version: 0,
};

function buildContext(overrides: Partial<Parameters<typeof useScoringHandlers>[0]> = {}) {
  const serveErrorState: ScoreboardUIState = {
    serveStep: 'none', pendingServeError: null, firstFaultDetail: null, isServeEffectModalOpen: false,
  };
  return {
    matchId: 'match-1', match: BASE_MATCH, isOnline: true,
    enqueue: jest.fn().mockResolvedValue(undefined), engineRef: { current: null as any },
    tokenRef: { current: 'test-token' }, modalParamsRef: { current: {} },
    openRef: { current: jest.fn() }, pointSequenceRef: { current: 0 }, serveErrorState,
    setMatch: jest.fn(), setScoreState: jest.fn(), setIsLoading: jest.fn(), setError: jest.fn(),
    setSetupLoading: jest.fn(), setPointsHistory: jest.fn(), setShowFinishedBanner: jest.fn(),
    closeServeErrorModal: jest.fn(), setFirstServeError: jest.fn(), clearFirstServeError: jest.fn(),
    setServeStep: jest.fn(), open: jest.fn(), close: jest.fn(), closeAll: jest.fn(),
    isProcessingRef: { current: false }, debounceTimerRef: { current: null },
    ...overrides,
  };
}

describe('useScoringHandlers — confirmMatchSetup regressão 1º ponto', () => {
  beforeEach(() => jest.clearAllMocks());

  it('não atualiza match otimisticamente e só fecha modal após PATCH e fetchMatch', async () => {
    const events: string[] = [];
    const setMatch = jest.fn(() => events.push('setMatch'));
    const close = jest.fn(() => events.push('close'));
    const engineRef = { current: null as any };
    const started = { ...BASE_MATCH, initialServerId: 'p1', state: 'IN_PROGRESS', version: 1 };

    (global.fetch as jest.Mock)
      .mockImplementationOnce(async () => { events.push('patch'); return { ok: true, json: async () => ({ version: 1 }) }; })
      .mockImplementationOnce(async () => { events.push('get'); return { ok: true, json: async () => started }; });

    const { result } = renderHook(() => useScoringHandlers(buildContext({ setMatch, close, engineRef })));
    await act(async () => { await result.current.confirmMatchSetup('p1'); });

    expect(events).toEqual(['patch', 'get', 'setMatch', 'close']);
    expect(engineRef.current).not.toBeNull();
  });

  it('não fecha o modal se fetchMatch falhar e engineRef permanecer null', async () => {
    const close = jest.fn();
    const setError = jest.fn();
    const engineRef = { current: null as any };

    (global.fetch as jest.Mock)
      .mockResolvedValueOnce({ ok: true, json: async () => ({ version: 1 }) })
      .mockResolvedValueOnce({ ok: false, status: 500, json: async () => ({}) });

    const { result } = renderHook(() => useScoringHandlers(buildContext({ close, setError, engineRef })));
    await act(async () => { await result.current.confirmMatchSetup('p1'); });

    expect(close).not.toHaveBeenCalled();
    expect(setError).toHaveBeenCalledWith('Erro ao carregar partida');
    expect(engineRef.current).toBeNull();
  });
});
