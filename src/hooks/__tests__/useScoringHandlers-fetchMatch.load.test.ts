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
import { baseMatchData, createMockContext } from './fetchMatchTestKit';

global.fetch = jest.fn();

describe('useScoringHandlers - fetchMatch loading & version guard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('deve buscar dados da partida com sucesso', async () => {
    const setMatch = jest.fn();
    const setScoreState = jest.fn();
    const setIsLoading = jest.fn();
    const matchData = { ...baseMatchData, version: 0 };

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
    const matchData = { ...baseMatchData, version: 5, lastPointSequence: 12 };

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
    const matchData = { ...baseMatchData, version: 5 };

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
    const staleData = { ...baseMatchData, version: 2 };

    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => staleData,
    });

    const ctx = createMockContext({
      match: { ...baseMatchData, version: 5 } as any,
      setMatch,
    });
    const { result } = renderHook(() => useScoringHandlers(ctx));

    await act(async () => {
      await result.current.fetchMatch();
    });

    expect(setMatch).not.toHaveBeenCalled();
  });
});
