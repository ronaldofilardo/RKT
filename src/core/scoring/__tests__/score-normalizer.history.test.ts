import { normalizeScoreState } from '../score-normalizer';

describe('normalizeScoreState - regular tiebreak reconstruction from history', () => {
  it('deve reconstruir tiebreakScore a partir do history para set 7-6', () => {
    const input = {
      state: {
        sets: [{ player1: 7, player2: 6, isTiebreak: false, tiebreakScore: null }],
        currentGame: { player1: 0, player2: 0 },
      },
      history: [
        {
          stateBefore: {
            sets: [{ player1: 6, player2: 6, isTiebreak: true, tiebreakScore: { player1: 7, player2: 5 } }],
          },
        },
      ],
    };

    const result = normalizeScoreState(input, 'BEST_OF_3');
    expect(result).not.toBeNull();
    expect(result!.sets[0].tiebreakScore).toEqual({ player1: 7, player2: 5 });
  });

  it('deve reconstruir tiebreakScore para set 6-7', () => {
    const input = {
      state: {
        sets: [{ player1: 6, player2: 7, isTiebreak: false, tiebreakScore: null }],
        currentGame: { player1: 0, player2: 0 },
      },
      history: [
        {
          stateBefore: {
            sets: [{ player1: 6, player2: 6, isTiebreak: true, tiebreakScore: { player1: 5, player2: 7 } }],
          },
        },
      ],
    };

    const result = normalizeScoreState(input, 'BEST_OF_3');
    expect(result).not.toBeNull();
    expect(result!.sets[0].tiebreakScore).toEqual({ player1: 5, player2: 7 });
  });

  it('NÃO deve alterar set que não é 7-6 ou 6-7', () => {
    const input = {
      state: {
        sets: [{ player1: 6, player2: 4, isTiebreak: false, tiebreakScore: null }],
        currentGame: { player1: 0, player2: 0 },
      },
      history: [],
    };

    const result = normalizeScoreState(input, 'BEST_OF_3');
    expect(result).not.toBeNull();
    expect(result!.sets[0].tiebreakScore).toBeNull();
  });

  it('deve buscar history de trás pra frente para reconstruir', () => {
    const input = {
      state: {
        sets: [{ player1: 7, player2: 6, isTiebreak: false, tiebreakScore: null }],
        currentGame: { player1: 0, player2: 0 },
      },
      history: [
        {
          stateBefore: {
            sets: [{ player1: 5, player2: 6, isTiebreak: false }],
          },
        },
        {
          stateBefore: {
            sets: [{ player1: 6, player2: 6, isTiebreak: true, tiebreakScore: { player1: 7, player2: 6 } }],
          },
        },
      ],
    };

    const result = normalizeScoreState(input, 'BEST_OF_3');
    expect(result).not.toBeNull();
    expect(result!.sets[0].tiebreakScore).toEqual({ player1: 7, player2: 6 });
  });
});
