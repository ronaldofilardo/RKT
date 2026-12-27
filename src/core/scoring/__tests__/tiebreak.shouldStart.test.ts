import { shouldStartTiebreak } from '../tiebreak';
import { createBaseState, createConfig, makeSet } from './tiebreakTestKit';

describe('shouldStartTiebreak', () => {
  it('deve retornar false quando placar não é 6-6', () => {
    const set = makeSet({ player1: 5, player2: 4 });
    expect(shouldStartTiebreak(set, createBaseState(), createConfig())).toBe(false);
  });

  it('deve retornar true em 6-6 para BEST_OF_3', () => {
    expect(shouldStartTiebreak(makeSet(), createBaseState(), createConfig({ format: 'BEST_OF_3' }))).toBe(true);
  });

  it('deve retornar true em 6-6 para BEST_OF_5 (não é set decisivo)', () => {
    const state = createBaseState({ setsWon: { player1: 1, player2: 0 } });
    expect(shouldStartTiebreak(makeSet(), state, createConfig({ format: 'BEST_OF_5' }))).toBe(true);
  });

  it('deve retornar true em 6-6 para BEST_OF_5 no 5º set decisivo', () => {
    const state = createBaseState({ setsWon: { player1: 2, player2: 2 } });
    expect(shouldStartTiebreak(makeSet(), state, createConfig({ format: 'BEST_OF_5' }))).toBe(true);
  });

  it('deve retornar false quando está empatado 1-1 em sets para BEST_OF_3_MATCH_TB (com 2+ sets)', () => {
    const state = createBaseState({
      setsWon: { player1: 1, player2: 1 },
      sets: [
        { player1: 6, player2: 4, isTiebreak: false, tiebreakScore: null },
        { player1: 4, player2: 6, isTiebreak: false, tiebreakScore: null },
      ],
    });
    expect(shouldStartTiebreak(makeSet(), state, createConfig({ format: 'BEST_OF_3_MATCH_TB' }))).toBe(false);
  });

  it('deve retornar true em 6-6 para BEST_OF_3_MATCH_TB quando não está 1-1', () => {
    const state = createBaseState({ setsWon: { player1: 1, player2: 0 } });
    expect(shouldStartTiebreak(makeSet(), state, createConfig({ format: 'BEST_OF_3_MATCH_TB' }))).toBe(true);
  });

  it('deve retornar false quando está empatado 1-1 em sets para BEST_OF_3_NO_AD (com 2+ sets)', () => {
    const state = createBaseState({
      setsWon: { player1: 1, player2: 1 },
      sets: [
        { player1: 6, player2: 4, isTiebreak: false, tiebreakScore: null },
        { player1: 4, player2: 6, isTiebreak: false, tiebreakScore: null },
      ],
    });
    expect(shouldStartTiebreak(makeSet(), state, createConfig({ format: 'BEST_OF_3_NO_AD' }))).toBe(false);
  });

  it('deve retornar true em 6-6 para SHORT_SET_2V2_NO_AD', () => {
    const set = makeSet({ player1: 6, player2: 6 });
    expect(shouldStartTiebreak(set, createBaseState(), createConfig({ format: 'SHORT_SET_2V2_NO_AD' }))).toBe(true);
  });

  it('deve retornar false em 3-3 e 4-4 para SHORT_SET_2V2_NO_AD (regra de 4 games removida)', () => {
    const state = createBaseState();
    const config = createConfig({ format: 'SHORT_SET_2V2_NO_AD' });
    expect(shouldStartTiebreak(makeSet({ player1: 3, player2: 3 }), state, config)).toBe(false);
    expect(shouldStartTiebreak(makeSet({ player1: 4, player2: 4 }), state, config)).toBe(false);
    expect(shouldStartTiebreak(makeSet({ player1: 2, player2: 3 }), state, config)).toBe(false);
  });

  it('deve retornar true em 6-6 para BEST_OF_3_MATCH_TB quando 0-0 com 1 set', () => {
    const state = createBaseState({ setsWon: { player1: 0, player2: 0 } });
    expect(shouldStartTiebreak(makeSet(), state, createConfig({ format: 'BEST_OF_3_MATCH_TB' }))).toBe(true);
  });
});
