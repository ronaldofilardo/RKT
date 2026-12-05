import { describe, it, expect, beforeEach, jest } from '@jest/globals';

const mockFindMany = jest.fn<any>();
jest.mock('@/lib/prisma', () => ({
  prisma: { coachAthleteLink: { findMany: mockFindMany } },
}));

describe('gestor-matches-coach-links.logic', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('consulta apenas atletas externos ao clube e enriquece o player', async () => {
    mockFindMany.mockResolvedValue([
      { playerId: 'ext-1', coach: { name: 'Treinador Carlos' } },
    ]);
    const { loadExternalCoachNameMap, enrichPlayerWithCoachLink } = await import(
      '../gestor-matches-coach-links.logic'
    );

    const rows = [
      { player1: { id: 'club-1', name: 'A' }, player2: { id: 'ext-1', name: 'B' } },
    ];
    const map = await loadExternalCoachNameMap(rows, new Set(['club-1']));

    expect(mockFindMany).toHaveBeenCalledWith({
      where: { playerId: { in: ['ext-1'] }, status: 'ACTIVE' },
      select: { playerId: true, coach: { select: { name: true } } },
    });
    expect(enrichPlayerWithCoachLink({ id: 'club-1', name: 'A' }, true, map)).toEqual({
      id: 'club-1', name: 'A', isClubAthlete: true,
    });
    expect(enrichPlayerWithCoachLink({ id: 'ext-1', name: 'B' }, false, map)).toEqual({
      id: 'ext-1', name: 'B', isClubAthlete: false, coachAthleteLinks: [{ coach: { name: 'Treinador Carlos' } }],
    });
  });

  it('não consulta o banco quando todos os atletas são do clube', async () => {
    const { loadExternalCoachNameMap } = await import('../gestor-matches-coach-links.logic');
    const map = await loadExternalCoachNameMap([{ player1: { id: 'club-1' } }], new Set(['club-1']));

    expect(mockFindMany).not.toHaveBeenCalled();
    expect(map.size).toBe(0);
  });
});
