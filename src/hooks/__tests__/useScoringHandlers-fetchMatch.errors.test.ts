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
import { createMockContext } from './fetchMatchTestKit';

global.fetch = jest.fn();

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
});
