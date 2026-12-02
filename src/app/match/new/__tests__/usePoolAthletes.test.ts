/**
 * @jest-environment jsdom
 */
import { renderHook, act } from '@testing-library/react';
import { usePoolAthletes } from '../hooks/usePoolAthletes';

describe('usePoolAthletes', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: { players: [{ id: 'p-out', name: 'Atleta Externo' }] } }),
    }) as any;
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.resetAllMocks();
  });

  it('carrega atletas de outros clubes via /api/players/pool e filtra por busca', async () => {
    const { result } = renderHook(() => usePoolAthletes());
    await act(async () => { jest.advanceTimersByTime(10); await Promise.resolve(); });

    expect(global.fetch).toHaveBeenCalledWith('/api/players/pool?myClub=false&excludeMyClub=true&limit=100');
    expect(result.current.poolAthletes).toEqual([{ id: 'p-out', name: 'Atleta Externo' }]);

    act(() => { result.current.setPoolSearch('Carlos'); });
    await act(async () => { jest.advanceTimersByTime(300); await Promise.resolve(); });

    expect(global.fetch).toHaveBeenLastCalledWith('/api/players/pool?myClub=false&excludeMyClub=true&limit=100&q=Carlos');
  });
});
