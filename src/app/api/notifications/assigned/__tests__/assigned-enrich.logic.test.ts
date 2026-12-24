import { buildDerivedSummary } from '../assigned-enrich.logic';

const scoreWithSets = {
  sets: [
    { player1: 6, player2: 4 },
    { player1: 3, player2: 2 },
  ],
  currentGame: { player1: 0, player2: 0 },
  server: 'player1',
};

const emptyScore = {
  sets: [{ player1: 0, player2: 0 }],
  currentGame: { player1: 0, player2: 0 },
  server: 'player1',
};

describe('buildDerivedSummary', () => {
  it('retorna derivada ativa com parciais formatadas', () => {
    const out = buildDerivedSummary(
      undefined,
      { id: 'd1', sourceMatchId: 't1', state: 'IN_PROGRESS', format: 'BEST_OF_3', scoreState: scoreWithSets },
      'u1',
    );
    expect(out).toEqual({
      derivedMatchId: 'd1',
      derivedState: 'IN_PROGRESS',
      derivedScoreSummary: '6/4 3/2',
    });
  });

  it('omite derivedScoreSummary quando placar é vazio (—)', () => {
    const out = buildDerivedSummary(
      undefined,
      { id: 'd2', sourceMatchId: 't1', state: 'SCHEDULED', format: 'BEST_OF_3', scoreState: emptyScore },
      'u1',
    );
    expect(out).toEqual({ derivedMatchId: 'd2', derivedState: 'SCHEDULED' });
  });

  it('trata partida legada própria do anotador como sua própria derivada', () => {
    const out = buildDerivedSummary(
      {
        id: 'legacy-1',
        state: 'IN_PROGRESS',
        ctId: 'ct1',
        isTemplate: false,
        isPublicTemplate: false,
        createdByUserId: 'u1',
        format: 'BEST_OF_3',
        scoreState: scoreWithSets,
      },
      undefined,
      'u1',
    );
    expect(out).toEqual({
      derivedMatchId: 'legacy-1',
      derivedState: 'IN_PROGRESS',
      derivedScoreSummary: '6/4 3/2',
    });
  });

  it('retorna null para template de outro usuário sem derivada', () => {
    const out = buildDerivedSummary(
      {
        id: 'tpl-1',
        state: 'SCHEDULED',
        ctId: 'ct1',
        isTemplate: true,
        isPublicTemplate: false,
        createdByUserId: 'other',
        format: 'BEST_OF_3',
        scoreState: emptyScore,
      },
      undefined,
      'u1',
    );
    expect(out).toBeNull();
  });
});
