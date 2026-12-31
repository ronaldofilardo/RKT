import { buildAthleteCreatorSinceConditions, buildPlayerSinceConditions } from '../gestor-matches-since.logic';

describe('gestor-matches-since.logic', () => {
  it('buildPlayerSinceConditions exige createdAt >= since e visibility != PRIVATE para cada papel do atleta', () => {
    const since = new Date('2026-11-01T00:00:00Z');
    const conds = buildPlayerSinceConditions([{ playerId: 'p-1', since }]);

    expect(conds).toEqual([
      { player1Id: 'p-1', createdAt: { gte: since }, visibility: { not: 'PRIVATE' } },
      { player2Id: 'p-1', createdAt: { gte: since }, visibility: { not: 'PRIVATE' } },
      { player1PartnerId: 'p-1', createdAt: { gte: since }, visibility: { not: 'PRIVATE' } },
      { player2PartnerId: 'p-1', createdAt: { gte: since }, visibility: { not: 'PRIVATE' } },
    ]);
  });

  it('buildAthleteCreatorSinceConditions exige createdAt >= since e visibility != PRIVATE', () => {
    const since = new Date('2026-11-01T00:00:00Z');
    const conds = buildAthleteCreatorSinceConditions([{ userId: 'u-1', since }]);
    expect(conds).toEqual([{ createdByUserId: 'u-1', createdAt: { gte: since }, visibility: { not: 'PRIVATE' } }]);
  });
});
