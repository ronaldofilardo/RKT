/**
 * @jest-environment jsdom
 */
import { renderHook, act } from '@testing-library/react';
import { usePoolAthletes } from '../hooks/usePoolAthletes';

describe('usePoolAthletes', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    global.fetch = jest.fn().mockImplementation(async (url: string) => {
      if (url.includes('/api/players?scope=avulsos')) {
        return {
          ok: true,
          json: async () => ({
            data: {
              players: [
                { id: 'p-av', name: 'Convidado Avulso', userId: null },
                { id: 'p-self', name: 'Atleta Proprio', userId: 'u-1' },
              ],
            },
          }),
        };
      }
      return {
        ok: true,
        json: async () => ({
          data: {
            players: [{ id: 'p-out', name: 'Atleta Externo', originType: 'INDEPENDENT', originLabel: 'Independente' }],
          },
        }),
      };
    }) as any;
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.resetAllMocks();
  });

  it('carrega atletas de outros clubes via /api/players/pool, distingue isSelfPlayer em avulsos e filtra por busca', async () => {
    const { result } = renderHook(() => usePoolAthletes());
    await act(async () => { jest.advanceTimersByTime(10); await Promise.resolve(); });

    expect(global.fetch).toHaveBeenCalledWith('/api/players/pool?myClub=false&excludeMyClub=true&limit=100');
    expect(result.current.poolAthletes).toEqual([
      { id: 'p-av', name: 'Convidado Avulso', userId: null, isAvulso: true, isCreatorAvulso: true, isSelfPlayer: false },
      { id: 'p-self', name: 'Atleta Proprio', userId: 'u-1', isAvulso: false, isCreatorAvulso: false, isSelfPlayer: true },
      { id: 'p-out', name: 'Atleta Externo', originType: 'INDEPENDENT', originLabel: 'Independente' },
    ]);

    act(() => { result.current.setPoolSearch('Carlos'); });
    await act(async () => { jest.advanceTimersByTime(300); await Promise.resolve(); });

    expect(global.fetch).toHaveBeenCalledWith('/api/players/pool?myClub=false&excludeMyClub=true&limit=100&q=Carlos');
    expect(global.fetch).toHaveBeenCalledWith('/api/players?scope=avulsos&includeSelf=true&limit=100&q=Carlos');
  });
});
