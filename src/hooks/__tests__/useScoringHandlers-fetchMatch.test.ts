/**
 * @jest-environment jsdom
 */
jest.mock('@/core/scoring/engine', () => {
  const makeInstance = () => {
    const instance: any = {};
    instance.getState = jest.fn().mockReturnValue({
      sets: [],
      currentGame: { player1: 0, player2: 0, isDeuce: false, advantage: null, secondServe: false },
      server: 'player1',
      isFinished: false,
      winner: null,
      setsWon: { player1: 0, player2: 0 },
      startedAt: null,
      secondServe: false,
    });
    instance.applyPoint = jest.fn();
    instance.isFinished = jest.fn().mockReturnValue(false);
    instance.getPointHistory = jest.fn().mockReturnValue([]);
    instance.restorePointHistory = jest.fn();
    return instance;
  };
  const MockScoringEngine: any = jest.fn().mockImplementation(function (this: any) {
    Object.assign(this, makeInstance());
  });
  // restorePointHistory do mock se comporta como o engine real: popula
  // o retorno de getPointHistory (necessário para o slice de pointsHistory).
  MockScoringEngine.fromSerialized = jest.fn(() => {
    const instance = makeInstance();
    instance.restorePointHistory.mockImplementation((history: any[]) => {
      instance.getPointHistory.mockReturnValue(history);
    });
    return instance;
  });
  return { ScoringEngine: MockScoringEngine };
});

import { renderHook } from '@testing-library/react';
import { act } from 'react';
import { useScoringHandlers } from '@/hooks/useScoringHandlers';
import type { ScoreboardUIState } from '@/hooks/useScoreboardUIState';

global.fetch = jest.fn();

function createMockContext(overrides: Partial<Parameters<typeof useScoringHandlers>[0]> = {}) {
  const match = {
    id: 'match-1',
    format: 'BEST_OF_3',
    player1: { id: 'p1', name: 'Player 1' },
    player2: { id: 'p2', name: 'Player 2' },
    initialServerId: 'p1',
    scoreState: null,
    state: 'IN_PROGRESS',
  };

  const defaultServeErrorState: ScoreboardUIState = {
    serveStep: 'none',
    pendingServeError: null,
    firstFaultDetail: null,
    isServeEffectModalOpen: false,
  };

  const ctx = {
    matchId: 'match-1',
    match,
    isOnline: true,
    enqueue: jest.fn().mockResolvedValue(undefined),
    engineRef: { current: null as any },
    tokenRef: { current: 'test-token' },
    modalParamsRef: { current: {} },
    openRef: { current: jest.fn() },
    pointSequenceRef: { current: 0 },
    serveErrorState: defaultServeErrorState,
    setMatch: jest.fn(),
    setScoreState: jest.fn(),
    setIsLoading: jest.fn(),
    setError: jest.fn(),
    setSetupLoading: jest.fn(),
    setPointsHistory: jest.fn(),
    setShowFinishedBanner: jest.fn(),
    closeServeErrorModal: jest.fn(),
    setFirstServeError: jest.fn(),
    clearFirstServeError: jest.fn(),
    setServeStep: jest.fn(),
    open: jest.fn(),
    close: jest.fn(),
    closeAll: jest.fn(),
    isProcessingRef: { current: false },
    debounceTimerRef: { current: null },
    ...overrides,
  };

  return ctx;
}

describe('useScoringHandlers - fetchMatch error handling', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('deve tratar erro com mensagem detalhada quando fetch falha', async () => {
    const setError = jest.fn();
    const setIsLoading = jest.fn();
    
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: false,
      status: 403,
      json: async () => ({ error: 'FORBIDDEN', message: 'Você não tem acesso a esta partida' }),
    });

    const ctx = createMockContext({ setError, setIsLoading });
    const { result } = renderHook(() => useScoringHandlers(ctx));

    await act(async () => {
      await result.current.fetchMatch();
    });

    expect(setError).toHaveBeenCalledWith('Erro ao carregar partida');
    expect(setIsLoading).toHaveBeenCalledWith(false);
  });

  it('deve tratar erro quando API retorna erro genérico', async () => {
    const setError = jest.fn();
    const setIsLoading = jest.fn();
    
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => ({ error: 'INTERNAL_ERROR' }),
    });

    const ctx = createMockContext({ setError, setIsLoading });
    const { result } = renderHook(() => useScoringHandlers(ctx));

    await act(async () => {
      await result.current.fetchMatch();
    });

    expect(setError).toHaveBeenCalledWith('Erro ao carregar partida');
  });

  it('deve tratar erro quando response.json() falha', async () => {
    const setError = jest.fn();
    const setIsLoading = jest.fn();
    
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => {
        throw new Error('Invalid JSON');
      },
    });

    const ctx = createMockContext({ setError, setIsLoading });
    const { result } = renderHook(() => useScoringHandlers(ctx));

    await act(async () => {
      await result.current.fetchMatch();
    });

    expect(setError).toHaveBeenCalledWith('Erro ao carregar partida');
  });

  it('deve buscar dados da partida com sucesso', async () => {
    const setMatch = jest.fn();
    const setScoreState = jest.fn();
    const setIsLoading = jest.fn();
    
    const matchData = {
      id: 'match-1',
      format: 'BEST_OF_3',
      player1: { id: 'p1', name: 'Player 1' },
      player2: { id: 'p2', name: 'Player 2' },
      initialServerId: 'p1',
      scoreState: null,
      state: 'IN_PROGRESS',
      version: 0,
    };

    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => matchData,
    });

    const ctx = createMockContext({ setMatch, setScoreState, setIsLoading });
    const { result } = renderHook(() => useScoringHandlers(ctx));

    await act(async () => {
      await result.current.fetchMatch();
    });

    expect(setMatch).toHaveBeenCalledWith(matchData);
    expect(setIsLoading).toHaveBeenCalledWith(false);
  });

  it('deve inicializar pointSequenceRef com lastPointSequence quando disponível', async () => {
    const pointSequenceRef = { current: 0 };
    
    const matchData = {
      id: 'match-1',
      format: 'BEST_OF_3',
      player1: { id: 'p1', name: 'Player 1' },
      player2: { id: 'p2', name: 'Player 2' },
      initialServerId: 'p1',
      scoreState: null,
      state: 'IN_PROGRESS',
      version: 5,
      lastPointSequence: 12,
    };

    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => matchData,
    });

    const ctx = createMockContext({ pointSequenceRef });
    const { result } = renderHook(() => useScoringHandlers(ctx));

    await act(async () => {
      await result.current.fetchMatch();
    });

    expect(pointSequenceRef.current).toBe(12);
  });

  it('deve inicializar pointSequenceRef com version como fallback se lastPointSequence não existir', async () => {
    const pointSequenceRef = { current: 0 };
    
    const matchData = {
      id: 'match-1',
      format: 'BEST_OF_3',
      player1: { id: 'p1', name: 'Player 1' },
      player2: { id: 'p2', name: 'Player 2' },
      initialServerId: 'p1',
      scoreState: null,
      state: 'IN_PROGRESS',
      version: 5,
    };

    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => matchData,
    });

    const ctx = createMockContext({ pointSequenceRef });
    const { result } = renderHook(() => useScoringHandlers(ctx));

    await act(async () => {
      await result.current.fetchMatch();
    });

    expect(pointSequenceRef.current).toBe(5);
  });

  it('não deve sobrescrever setMatch quando resposta tem versão mais antiga que matchVersionRef', async () => {
    const setMatch = jest.fn();
    const staleData = {
      id: 'match-1',
      format: 'BEST_OF_3',
      player1: { id: 'p1', name: 'Player 1' },
      player2: { id: 'p2', name: 'Player 2' },
      initialServerId: 'p1',
      scoreState: null,
      state: 'IN_PROGRESS',
      version: 2,
    };

    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => staleData,
    });

    const ctx = createMockContext({
      match: {
        id: 'match-1',
        format: 'BEST_OF_3',
        player1: { id: 'p1', name: 'Player 1' },
        player2: { id: 'p2', name: 'Player 2' },
        initialServerId: 'p1',
        scoreState: null,
        state: 'IN_PROGRESS',
        version: 5,
      } as any,
      setMatch,
    });
    const { result } = renderHook(() => useScoringHandlers(ctx));

    await act(async () => {
      await result.current.fetchMatch();
    });

    expect(setMatch).not.toHaveBeenCalled();
  });
});

describe('useScoringHandlers - fetchMatch(true) preserva histórico do engine (bug do Voltar inativo)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  const matchData = {
    id: 'match-1',
    format: 'BEST_OF_3',
    player1: { id: 'p1', name: 'Player 1' },
    player2: { id: 'p2', name: 'Player 2' },
    initialServerId: 'p1',
    scoreState: {
      sets: [{ player1: 1, player2: 0, isTiebreak: false, tiebreakScore: null }],
      currentGame: { player1: 0, player2: 0, isDeuce: false, advantage: null, secondServe: false },
      server: 'player1',
      isFinished: false,
      winner: null,
      setsWon: { player1: 1, player2: 0 },
    },
    state: 'IN_PROGRESS',
    version: 3,
  };

  it('deve restaurar o histórico do engine anterior no engine recriado — botão Voltar continua ativo', async () => {
    const previousHistory = [
      { stateBefore: {}, point: { winnerId: 'p1', type: 'WINNER' } },
      { stateBefore: {}, point: { winnerId: 'p2', type: 'WINNER' } },
    ];
    const getPointHistory = jest.fn().mockReturnValue(previousHistory);

    const oldEngine = { getPointHistory } as any;

    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => matchData,
    });

    const ctx = createMockContext({ engineRef: { current: oldEngine } });
    const { result } = renderHook(() => useScoringHandlers(ctx));

    await act(async () => {
      await result.current.fetchMatch(true);
    });

    // Histórico capturado do engine ANTIGO...
    expect(getPointHistory).toHaveBeenCalled();
    // ...e restaurado no engine NOVO (fromSerialized do servidor não
    // inclui history — sem isso getHistoryLength() ficaria 0 e o botão
    // "Voltar" desabilitaria mesmo com pontos registrados).
    expect(ctx.engineRef.current.restorePointHistory).toHaveBeenCalledWith(previousHistory);
  });

  it('deve popular pointsHistory a partir do histórico restaurado (antes era zerado)', async () => {
    const setPointsHistory = jest.fn();
    const previousHistory = [
      { stateBefore: {}, point: { winnerId: 'p1', type: 'WINNER' } },
      { stateBefore: {}, point: { winnerId: 'p2', type: 'WINNER' } },
    ];
    const oldEngine = { getPointHistory: jest.fn().mockReturnValue(previousHistory) } as any;

    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => matchData,
    });

    const ctx = createMockContext({
      engineRef: { current: oldEngine },
      setPointsHistory,
    });
    const { result } = renderHook(() => useScoringHandlers(ctx));

    await act(async () => {
      await result.current.fetchMatch(true);
    });

    expect(setPointsHistory).toHaveBeenCalledWith(['p1', 'p2']);
  });

  it('não deve substituir o engine quando forceEngineReset=false e engine já existe', async () => {
    const existingEngine = { getPointHistory: jest.fn().mockReturnValue([]) } as any;

    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => matchData,
    });

    const ctx = createMockContext({ engineRef: { current: existingEngine } });
    const { result } = renderHook(() => useScoringHandlers(ctx));

    await act(async () => {
      await result.current.fetchMatch(false);
    });

    expect(ctx.engineRef.current).toBe(existingEngine);
  });

  it('não deve quebrar quando engine anterior não existe (primeira carga)', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => matchData,
    });

    const ctx = createMockContext({ engineRef: { current: null } });
    const { result } = renderHook(() => useScoringHandlers(ctx));

    await act(async () => {
      await result.current.fetchMatch(true);
    });

    expect(ctx.engineRef.current).not.toBeNull();
  });
});