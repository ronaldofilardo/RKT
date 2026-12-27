import {
  getSinglePointDisplay,
  getLastSetPointDisplay,
} from '@/components/dashboard/match-card.logic';

describe('getSinglePointDisplay', () => {
  it('retorna GAME_POINTS[0] quando currentGame é undefined', () => {
    expect(getSinglePointDisplay(undefined, 'player1')).toBe('0');
  });

  it('retorna 15 para player1 com 1 ponto', () => {
    expect(
      getSinglePointDisplay({ player1: 1, player2: 0 }, 'player1'),
    ).toBe('15');
  });

  it('retorna AD quando advantage é do player', () => {
    expect(
      getSinglePointDisplay({ player1: 3, player2: 3, advantage: 'player1' }, 'player1'),
    ).toBe('AD');
  });

  it('retorna 40 quando advantage é do adversário', () => {
    expect(
      getSinglePointDisplay({ player1: 3, player2: 3, advantage: 'player2' }, 'player1'),
    ).toBe('40');
  });

  it('funciona para player2', () => {
    expect(
      getSinglePointDisplay({ player1: 0, player2: 2 }, 'player2'),
    ).toBe('30');
  });
});

describe('getLastSetPointDisplay', () => {
  it('retorna "-" quando sets é vazio', () => {
    expect(getLastSetPointDisplay([], 'player1')).toBe('-');
  });

  it('retorna "-" quando sets é undefined', () => {
    expect(getLastSetPointDisplay(undefined, 'player1')).toBe('-');
  });

  it('retorna games do último set quando não é tiebreak', () => {
    const sets = [
      { player1: 6, player2: 4 },
      { player1: 3, player2: 6 },
    ];
    expect(getLastSetPointDisplay(sets, 'player1')).toBe('3');
    expect(getLastSetPointDisplay(sets, 'player2')).toBe('6');
  });

  it('retorna pontos do tiebreak quando último set é tiebreak', () => {
    const sets = [
      { player1: 6, player2: 4, isTiebreak: false, tiebreakScore: null },
      { player1: 0, player2: 0, isTiebreak: true, tiebreakScore: { player1: 10, player2: 7 } },
    ];
    expect(getLastSetPointDisplay(sets, 'player1')).toBe('10');
    expect(getLastSetPointDisplay(sets, 'player2')).toBe('7');
  });
});
