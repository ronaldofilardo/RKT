import { applyTiebreakPoint } from '../tiebreak';
import { createBaseState, createConfig } from './tiebreakTestKit';

describe('applyTiebreakPoint - match tiebreak', () => {
  it('deve tratar match tiebreak (tbMin=10) para MATCH_TB_10', () => {
    const state = createBaseState({
      sets: [{ player1: 0, player2: 0, isTiebreak: true, tiebreakScore: { player1: 9, player2: 7 } }],
      setsWon: { player1: 0, player2: 0 },
    });
    const result = applyTiebreakPoint(state, 'player1', createConfig({ format: 'MATCH_TB_10' }));
    expect(result.isFinished).toBe(true);
    expect(result.winner).toBe('player1');
  });

  it('NÃO deve finalizar match tiebreak em 7-5 (precisa de 10)', () => {
    const state = createBaseState({
      sets: [{ player1: 0, player2: 0, isTiebreak: true, tiebreakScore: { player1: 6, player2: 5 } }],
    });
    const result = applyTiebreakPoint(state, 'player1', createConfig({ format: 'MATCH_TB_10' }));
    expect(result.isFinished).toBe(false);
  });

  it('deve tratar match tiebreak no 5º set de BEST_OF_5', () => {
    const state = createBaseState({
      sets: [
        { player1: 6, player2: 4, isTiebreak: false, tiebreakScore: null },
        { player1: 4, player2: 6, isTiebreak: false, tiebreakScore: null },
        { player1: 6, player2: 4, isTiebreak: false, tiebreakScore: null },
        { player1: 4, player2: 6, isTiebreak: false, tiebreakScore: null },
        { player1: 6, player2: 6, isTiebreak: true, tiebreakScore: { player1: 9, player2: 8 } },
      ],
      setsWon: { player1: 2, player2: 2 },
    });
    const result = applyTiebreakPoint(state, 'player1', createConfig({ format: 'BEST_OF_5' }));
    expect(result.isFinished).toBe(true);
    expect(result.winner).toBe('player1');
  });

  it('deve tratar match tiebreak no 3º set de BEST_OF_3_MATCH_TB', () => {
    const state = createBaseState({
      sets: [
        { player1: 6, player2: 4, isTiebreak: false, tiebreakScore: null },
        { player1: 4, player2: 6, isTiebreak: false, tiebreakScore: null },
        { player1: 0, player2: 0, isTiebreak: true, tiebreakScore: { player1: 9, player2: 8 } },
      ],
      setsWon: { player1: 1, player2: 1 },
    });
    const result = applyTiebreakPoint(
      state,
      'player1',
      createConfig({ format: 'BEST_OF_3_MATCH_TB' })
    );
    expect(result.isFinished).toBe(true);
    expect(result.winner).toBe('player1');
  });

  it('NÃO deve considerar match tiebreak quando sets.length não bate (BEST_OF_5 com 1 set)', () => {
    const state = createBaseState({
      sets: [{ player1: 6, player2: 6, isTiebreak: true, tiebreakScore: { player1: 6, player2: 5 } }],
      setsWon: { player1: 0, player2: 0 },
    });
    const result = applyTiebreakPoint(state, 'player1', createConfig({ format: 'BEST_OF_5' }));
    expect(result.isFinished).toBe(false);
  });
});
