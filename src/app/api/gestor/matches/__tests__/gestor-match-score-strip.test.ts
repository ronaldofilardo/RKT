import { describe, it, expect } from '@jest/globals';
import { stripMatchScoreHistory } from '../gestor-match-score-strip.logic';

describe('stripMatchScoreHistory', () => {
  it('zera history de envelope com state mantendo o estado intacto', () => {
    const input = {
      state: { sets: [{ player1: 6, player2: 4 }], isFinished: true },
      history: [{ point: 1 }, { point: 2 }],
    };

    expect(stripMatchScoreHistory(input)).toEqual({
      state: { sets: [{ player1: 6, player2: 4 }], isFinished: true },
      history: [],
    });
  });

  it('remove history de objeto plano legado sem envelope state', () => {
    const input = {
      sets: [{ player1: 3, player2: 2 }],
      history: [{ point: 1 }],
    };

    expect(stripMatchScoreHistory(input)).toEqual({
      sets: [{ player1: 3, player2: 2 }],
    });
  });

  it('preserva null, undefined e estado plano sem history', () => {
    const plain = { sets: [{ player1: 1, player2: 0 }] };

    expect(stripMatchScoreHistory(null)).toBeNull();
    expect(stripMatchScoreHistory(undefined)).toBeUndefined();
    expect(stripMatchScoreHistory(plain)).toBe(plain);
  });
});
