import { buildAthleteCreatorSinceConditions, buildPlayerSinceConditions } from '../gestor-matches-since.logic';

describe('gestor-matches-since.logic', () => {
  it('buildPlayerSinceConditions exige createdAt >= since para cada papel do atleta', () => {
    const since = new Date('2026-11-01T00:00:00Z');
    const conds = buildPlayerSinceConditions([{ playerId: 'p-1', since }]);

    expect(conds).toEqual([
      { player1Id: 'p-1', createdAt: { gte: since } },
      { player2Id: 'p-1', createdAt: { gte: since } },
      { player1PartnerId: 'p-1', createdAt: { gte: since } },
      { player2PartnerId: 'p-1', createdAt: { gte: since } },
    ]);
  });

  it('buildAthleteCreatorSinceConditions exige createdAt >= since para partidas criadas pelo atleta', () => {
    const since = new Date('2026-11-01T00:00:00Z');
    const conds = buildAthleteCreatorSinceConditions([{ userId: 'u-1', since }]);
    expect(conds).toEqual([{ createdByUserId: 'u-1', createdAt: { gte: since } }]);
  });
});
