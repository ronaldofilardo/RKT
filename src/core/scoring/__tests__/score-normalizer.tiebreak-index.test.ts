import { isMatchTiebreakSetIndex } from '../score-normalizer';

describe('isMatchTiebreakSetIndex', () => {
  it('deve retornar true para set 1 em MATCH_TB_10', () => {
    expect(isMatchTiebreakSetIndex(0, 1, 'MATCH_TB_10')).toBe(true);
  });

  it('deve retornar false para set 2 em MATCH_TB_10', () => {
    expect(isMatchTiebreakSetIndex(1, 2, 'MATCH_TB_10')).toBe(false);
  });

  it('deve retornar false para 5º set em BEST_OF_5 quando 2-2 sem games em 6-6', () => {
    expect(isMatchTiebreakSetIndex(4, 5, 'BEST_OF_5', { p1Won: 2, p2Won: 2 })).toBe(false);
    expect(isMatchTiebreakSetIndex(4, 5, 'BEST_OF_5', { p1Won: 2, p2Won: 2 }, { player1: 6, player2: 6 })).toBe(true);
  });

  it('deve retornar true para 5º set em BEST_OF_5_MATCH_TB quando 2-2', () => {
    expect(isMatchTiebreakSetIndex(4, 5, 'BEST_OF_5_MATCH_TB', { p1Won: 2, p2Won: 2 })).toBe(true);
  });

  it('deve retornar false para 5º set em BEST_OF_5 quando não 2-2', () => {
    expect(isMatchTiebreakSetIndex(4, 5, 'BEST_OF_5', { p1Won: 2, p2Won: 1 })).toBe(false);
  });

  it('deve retornar false para set não-decisivo em BEST_OF_5', () => {
    expect(isMatchTiebreakSetIndex(0, 5, 'BEST_OF_5', { p1Won: 0, p2Won: 0 })).toBe(false);
  });

  it('deve retornar true para 3º set em BEST_OF_3_MATCH_TB quando 1-1', () => {
    expect(isMatchTiebreakSetIndex(2, 3, 'BEST_OF_3_MATCH_TB', { p1Won: 1, p2Won: 1 })).toBe(true);
  });

  it('deve retornar false para 3º set em BEST_OF_3_MATCH_TB quando não 1-1', () => {
    expect(isMatchTiebreakSetIndex(2, 3, 'BEST_OF_3_MATCH_TB', { p1Won: 1, p2Won: 0 })).toBe(false);
  });

  it('deve retornar true para 3º set em BEST_OF_3_NO_AD quando 1-1', () => {
    expect(isMatchTiebreakSetIndex(2, 3, 'BEST_OF_3_NO_AD', { p1Won: 1, p2Won: 1 })).toBe(true);
  });

  it('deve retornar true para 3º set em SHORT_SET_2V2_NO_AD quando 1-1', () => {
    expect(isMatchTiebreakSetIndex(2, 3, 'SHORT_SET_2V2_NO_AD', { p1Won: 1, p2Won: 1 })).toBe(true);
  });

  it('deve retornar false para formatos sem match tiebreak', () => {
    expect(isMatchTiebreakSetIndex(0, 1, 'BEST_OF_3')).toBe(false);
    expect(isMatchTiebreakSetIndex(2, 3, 'PRO_SET_8')).toBe(false);
  });
});
