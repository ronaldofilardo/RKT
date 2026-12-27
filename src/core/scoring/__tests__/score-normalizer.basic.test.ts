import { normalizeScoreState } from '../score-normalizer';

describe('normalizeScoreState - basic parsing and defaults', () => {
  it('deve retornar null para input null/undefined', () => {
    expect(normalizeScoreState(null)).toBeNull();
    expect(normalizeScoreState(undefined)).toBeNull();
  });

  it('deve retornar null para string JSON inválida', () => {
    expect(normalizeScoreState('not json')).toBeNull();
  });

  it('deve parsear string JSON válida', () => {
    const input = JSON.stringify({
      sets: [{ player1: 0, player2: 0 }],
      currentGame: { player1: 0, player2: 0 },
    });

    const result = normalizeScoreState(input);
    expect(result).not.toBeNull();
    expect(result!.sets).toHaveLength(1);
  });

  it('deve extrair state de snapshot serializado { state, history }', () => {
    const input = {
      state: {
        sets: [{ player1: 6, player2: 4 }],
        currentGame: { player1: 0, player2: 0 },
      },
      history: [],
    };

    const result = normalizeScoreState(input);
    expect(result).not.toBeNull();
    expect(result!.sets[0].player1).toBe(6);
  });

  it('deve retornar null quando sets é null', () => {
    const input = { sets: null, currentGame: {} };
    expect(normalizeScoreState(input)).toBeNull();
  });

  it('deve adicionar currentGame default quando ausente', () => {
    const input = {
      sets: [{ player1: 0, player2: 0 }],
    };

    const result = normalizeScoreState(input);
    expect(result).not.toBeNull();
    expect(result!.currentGame).toEqual({
      player1: 0,
      player2: 0,
      isDeuce: false,
      advantage: null,
    });
  });

  describe('format without match tiebreak', () => {
    it('não deve alterar sets para BEST_OF_3 (sem MT)', () => {
      const input = {
        sets: [{ player1: 6, player2: 4 }],
        currentGame: { player1: 0, player2: 0 },
      };

      const result = normalizeScoreState(input, 'BEST_OF_3');
      expect(result).not.toBeNull();
      expect(result!.sets[0].player1).toBe(6);
    });
  });
});
