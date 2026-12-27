import { normalizeScoreState } from '../score-normalizer';

const emptyGame = { player1: 0, player2: 0 };

describe('normalizeScoreState - match tiebreak corruption fix (Bug #4)', () => {
  it('deve corromper set de MT em MATCH_TB_10 para formato canônico', () => {
    const input = {
      sets: [{ player1: 8, player2: 6, isTiebreak: false, tiebreakScore: null }],
      currentGame: emptyGame,
    };

    const result = normalizeScoreState(input, 'MATCH_TB_10');
    expect(result).not.toBeNull();
    expect(result!.sets[0].isTiebreak).toBe(true);
    expect(result!.sets[0].tiebreakScore).toEqual({ player1: 8, player2: 6 });
    expect(result!.sets[0].player1).toBe(0);
    expect(result!.sets[0].player2).toBe(0);
  });

  it('deve corromper set de MT em BEST_OF_3_MATCH_TB no 3º set', () => {
    const input = {
      sets: [
        { player1: 6, player2: 4, isTiebreak: false },
        { player1: 4, player2: 6, isTiebreak: false },
        { player1: 10, player2: 8, isTiebreak: false, tiebreakScore: null },
      ],
      currentGame: emptyGame,
    };

    const result = normalizeScoreState(input, 'BEST_OF_3_MATCH_TB');
    expect(result).not.toBeNull();
    expect(result!.sets[2].isTiebreak).toBe(true);
    expect(result!.sets[2].tiebreakScore).toEqual({ player1: 10, player2: 8 });
    expect(result!.sets[2].player1).toBe(0);
    expect(result!.sets[2].player2).toBe(0);
  });

  it('NÃO deve alterar set que já tem isTiebreak true', () => {
    const input = {
      sets: [{ player1: 0, player2: 0, isTiebreak: true, tiebreakScore: { player1: 5, player2: 3 } }],
      currentGame: emptyGame,
    };

    const result = normalizeScoreState(input, 'MATCH_TB_10');
    expect(result).not.toBeNull();
    expect(result!.sets[0].tiebreakScore).toEqual({ player1: 5, player2: 3 });
  });

  it('NÃO deve alterar set que já tem tiebreakScore', () => {
    const input = {
      sets: [{ player1: 7, player2: 6, isTiebreak: false, tiebreakScore: { player1: 7, player2: 5 } }],
      currentGame: emptyGame,
    };

    const result = normalizeScoreState(input, 'BEST_OF_3');
    expect(result).not.toBeNull();
    expect(result!.sets[0].tiebreakScore).toEqual({ player1: 7, player2: 5 });
  });

  it('NÃO deve alterar set normal (não é posição de MT)', () => {
    const input = {
      sets: [
        { player1: 6, player2: 4, isTiebreak: false, tiebreakScore: null },
        { player1: 3, player2: 6, isTiebreak: false, tiebreakScore: null },
      ],
      currentGame: emptyGame,
    };

    const result = normalizeScoreState(input, 'BEST_OF_3_MATCH_TB');
    expect(result).not.toBeNull();
    expect(result!.sets[0].player1).toBe(6);
    expect(result!.sets[1].player2).toBe(6);
  });

  it('NÃO deve converter 5º set 1-0 ou 8-6 de BEST_OF_5 em MT quando 2-2', () => {
    const input = {
      sets: [
        { player1: 6, player2: 4 }, { player1: 4, player2: 6 },
        { player1: 6, player2: 4 }, { player1: 4, player2: 6 },
        { player1: 1, player2: 0 },
      ],
      currentGame: emptyGame,
    };

    const result = normalizeScoreState(input, 'BEST_OF_5');
    expect(result).not.toBeNull();
    expect(result!.sets[4].isTiebreak).toBeFalsy();
    expect(result!.sets[4].player1).toBe(1);
  });

  it('deve converter 5º set de BEST_OF_5_MATCH_TB quando 2-2', () => {
    const input = {
      sets: [
        { player1: 6, player2: 4 }, { player1: 4, player2: 6 },
        { player1: 6, player2: 4 }, { player1: 4, player2: 6 },
        { player1: 8, player2: 6 },
      ],
      currentGame: emptyGame,
    };

    const result = normalizeScoreState(input, 'BEST_OF_5_MATCH_TB');
    expect(result).not.toBeNull();
    expect(result!.sets[4].isTiebreak).toBe(true);
    expect(result!.sets[4].tiebreakScore).toEqual({ player1: 8, player2: 6 });
  });

  it('NÃO deve corromper 5º set de BEST_OF_5 quando placar anterior não é 2-2', () => {
    const input = {
      sets: [
        { player1: 6, player2: 4 }, { player1: 6, player2: 4 },
        { player1: 6, player2: 4 }, { player1: 4, player2: 6 },
        { player1: 8, player2: 6 },
      ],
      currentGame: emptyGame,
    };

    const result = normalizeScoreState(input, 'BEST_OF_5');
    expect(result).not.toBeNull();
    expect(result!.sets[4].isTiebreak).toBeFalsy();
  });

  it('deve corromper SHORT_SET_2V2_NO_AD no 3º set quando 1-1', () => {
    const input = {
      sets: [{ player1: 4, player2: 2 }, { player1: 2, player2: 4 }, { player1: 5, player2: 3 }],
      currentGame: emptyGame,
    };

    const result = normalizeScoreState(input, 'SHORT_SET_2V2_NO_AD');
    expect(result).not.toBeNull();
    expect(result!.sets[2].isTiebreak).toBe(true);
    expect(result!.sets[2].tiebreakScore).toEqual({ player1: 5, player2: 3 });
  });
});
