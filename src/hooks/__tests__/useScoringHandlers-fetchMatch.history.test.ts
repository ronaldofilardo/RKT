/**
 * @jest-environment jsdom
 */
jest.mock('@/core/scoring/engine', () => {
  const { createMockScoringEngineModule } = require('./fetchMatchTestKit');
  return createMockScoringEngineModule();
});

import { renderHook } from '@testing-library/react';
import { act } from 'react';
import { useScoringHandlers } from '@/hooks/useScoringHandlers';
import { createMockContext, historyMatchData } from './fetchMatchTestKit';

global.fetch = jest.fn();

describe('useScoringHandlers - fetchMatch(true) preserva histórico do engine (bug do Voltar inativo)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('deve restaurar o histórico do engine anterior no engine recriado — botão Voltar continua ativo', async () => {
    const previousHistory = [
      { stateBefore: {}, point: { winnerId: 'p1', type: 'WINNER' } },
      { stateBefore: {}, point: { winnerId: 'p2', type: 'WINNER' } },
    ];
    const getPointHistory = jest.fn().mockReturnValue(previousHistory);
    const oldEngine = { getPointHistory } as any;

    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => historyMatchData,
    });

    const ctx = createMockContext({ engineRef: { current: oldEngine } });
    const { result } = renderHook(() => useScoringHandlers(ctx));

    await act(async () => {
      await result.current.fetchMatch(true);
    });

    expect(getPointHistory).toHaveBeenCalled();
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
      json: async () => historyMatchData,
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
      json: async () => historyMatchData,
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
      json: async () => historyMatchData,
    });

    const ctx = createMockContext({ engineRef: { current: null } });
    const { result } = renderHook(() => useScoringHandlers(ctx));

    await act(async () => {
      await result.current.fetchMatch(true);
    });

    expect(ctx.engineRef.current).not.toBeNull();
  });
});
