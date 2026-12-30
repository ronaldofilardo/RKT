import { buildActor, filterFollowedPlayers, type ActorRow } from '../access-actor.logic';

const NOW = new Date('2026-12-30T12:00:00.000Z');

function makeRow(): ActorRow {
  return {
    id: 'guardian-1',
    role: 'ANNOTATOR',
    isActive: true,
    canOperate: true,
    memberships: [],
    athleteProfile: null,
    guardianLinks: [
      {
        playerId: 'dep-club',
        confirmedAt: new Date('2026-01-01T00:00:00.000Z'),
        revokedAt: null,
        player: { id: 'dep-club', birthDate: new Date('2014-05-10T00:00:00.000Z') },
      },
      {
        playerId: 'dep-adult',
        confirmedAt: new Date('2026-01-01T00:00:00.000Z'),
        revokedAt: null,
        player: { id: 'dep-adult', birthDate: new Date('2005-01-01T00:00:00.000Z') },
      },
      {
        playerId: 'dep-revoked',
        confirmedAt: new Date('2026-01-01T00:00:00.000Z'),
        revokedAt: new Date('2026-06-01T00:00:00.000Z'),
        player: { id: 'dep-revoked', birthDate: new Date('2015-03-01T00:00:00.000Z') },
      },
    ],
    coachAthleteLinks: [{ playerId: 'coach-athlete-1' }],
    createdPlayers: [{ id: 'avulso-1' }],
  };
}

describe('access-actor.logic — RESPONSAVEL followedPlayerIds', () => {
  it('retorna apenas dependentes ativos quando activeArea é RESPONSAVEL', () => {
    const ids = filterFollowedPlayers(makeRow(), 'RESPONSAVEL', 'RESPONSAVEL', NOW);
    expect(ids).toEqual(['dep-club']);
  });

  it('retorna dependentes ativos também quando apenas contextId é RESPONSAVEL', () => {
    const actor = buildActor(makeRow(), NOW, 'RESPONSAVEL', null);
    expect(actor.guardianOfPlayerIds).toEqual(['dep-club']);
    expect(actor.followedPlayerIds).toEqual(['dep-club']);
  });

  it('mantém fallback defensivo quando guardianLinks vem apenas com playerId', () => {
    const row = makeRow();
    row.guardianLinks = [{ playerId: 'dep-fallback', revokedAt: null }];
    expect(filterFollowedPlayers(row, 'RESPONSAVEL', 'RESPONSAVEL', NOW)).toEqual(['dep-fallback']);
  });

  it('não afeta contexto PARTICULAR de treinador', () => {
    const ids = filterFollowedPlayers(makeRow(), 'PARTICULAR', 'TREINADOR_AVULSO', NOW);
    expect(ids).toEqual(['coach-athlete-1', 'avulso-1']);
  });
});
