import {
  isMatchTiebreakFormat,
  isSetIndexMatchTiebreak,
  isCurrentSetMatchTiebreak,
  normalizeScoreState,
} from '@/components/dashboard/match-card.logic';

describe('isMatchTiebreakFormat', () => {
  it('reconhece MATCH_TB_10', () => {
    expect(isMatchTiebreakFormat('MATCH_TB_10')).toBe(true);
  });

  it('reconhece BEST_OF_3_MATCH_TB', () => {
    expect(isMatchTiebreakFormat('BEST_OF_3_MATCH_TB')).toBe(true);
  });

  it('reconhece BEST_OF_5', () => {
    expect(isMatchTiebreakFormat('BEST_OF_5')).toBe(true);
  });

  it('reconhece BEST_OF_3_NO_AD', () => {
    expect(isMatchTiebreakFormat('BEST_OF_3_NO_AD')).toBe(true);
  });

  it('reconhece SHORT_SET_2V2_NO_AD', () => {
    expect(isMatchTiebreakFormat('SHORT_SET_2V2_NO_AD')).toBe(true);
  });

  it('rejeita BEST_OF_3', () => {
    expect(isMatchTiebreakFormat('BEST_OF_3')).toBe(false);
  });

  it('rejeita string vazia', () => {
    expect(isMatchTiebreakFormat('')).toBe(false);
  });
});

describe('isSetIndexMatchTiebreak', () => {
  it('retorna false para formato não-MT', () => {
    expect(isSetIndexMatchTiebreak([{ player1: 6, player2: 4 }], 0, 'BEST_OF_3')).toBe(false);
  });

  it('retorna true para MATCH_TB_10 no índice 0', () => {
    const sets = [{ player1: 0, player2: 0, isTiebreak: true, tiebreakScore: { player1: 3, player2: 2 } }];
    expect(isSetIndexMatchTiebreak(sets, 0, 'MATCH_TB_10')).toBe(true);
  });

  it('retorna false para BEST_OF_5 no índice 0 (primeiro set não é MT)', () => {
    expect(isSetIndexMatchTiebreak([{ player1: 6, player2: 4 }], 0, 'BEST_OF_5')).toBe(false);
  });

  it('retorna true para BEST_OF_5 no índice 4 com 4 sets anteriores 2-2', () => {
    const sets = [
      { player1: 6, player2: 4 }, { player1: 4, player2: 6 },
      { player1: 6, player2: 4 }, { player1: 4, player2: 6 },
      { player1: 0, player2: 0, isTiebreak: true, tiebreakScore: { player1: 3, player2: 2 } },
    ];
    expect(isSetIndexMatchTiebreak(sets, 4, 'BEST_OF_5')).toBe(true);
  });

  it('retorna false para BEST_OF_3_MATCH_TB no índice 0', () => {
    expect(isSetIndexMatchTiebreak([{ player1: 6, player2: 4 }], 0, 'BEST_OF_3_MATCH_TB')).toBe(false);
  });

  it('retorna true para BEST_OF_3_MATCH_TB no índice 2 com 2 sets anteriores 1-1', () => {
    const sets = [
      { player1: 6, player2: 4 }, { player1: 4, player2: 6 },
      { player1: 0, player2: 0, isTiebreak: true, tiebreakScore: { player1: 5, player2: 3 } },
    ];
    expect(isSetIndexMatchTiebreak(sets, 2, 'BEST_OF_3_MATCH_TB')).toBe(true);
  });
});

describe('isCurrentSetMatchTiebreak', () => {
  it('retorna false para sets vazios', () => {
    expect(isCurrentSetMatchTiebreak([], 'BEST_OF_5')).toBe(false);
  });

  it('retorna false para BEST_OF_3 (não é MT)', () => {
    expect(isCurrentSetMatchTiebreak([{ player1: 6, player2: 4 }], 'BEST_OF_3')).toBe(false);
  });

  it('retorna true para BEST_OF_5 com sets 2-2 e 5º set em tiebreak', () => {
    const sets = [
      { player1: 6, player2: 4 }, { player1: 4, player2: 6 },
      { player1: 6, player2: 4 }, { player1: 4, player2: 6 },
      { player1: 0, player2: 0, isTiebreak: true, tiebreakScore: { player1: 3, player2: 2 } },
    ];
    expect(isCurrentSetMatchTiebreak(sets, 'BEST_OF_5')).toBe(true);
  });

  it('retorna false para BEST_OF_5 com 1 set', () => {
    expect(isCurrentSetMatchTiebreak([{ player1: 3, player2: 2 }], 'BEST_OF_5')).toBe(false);
  });
});

describe('normalizeScoreState', () => {
  it('retorna null para null', () => {
    expect(normalizeScoreState(null)).toBeNull();
  });

  it('retorna null para undefined', () => {
    expect(normalizeScoreState(undefined)).toBeNull();
  });

  it('normaliza scoreState válido', () => {
    const raw = { sets: [{ player1: 6, player2: 4 }], currentGame: { player1: 0, player2: 0 } };
    const result = normalizeScoreState(raw);
    expect(result).not.toBeNull();
    expect(result!.sets).toEqual([{ player1: 6, player2: 4 }]);
  });
});
