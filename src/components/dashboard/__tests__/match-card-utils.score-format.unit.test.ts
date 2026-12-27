import { formatSetScore, formatGamePoints } from '@/components/dashboard/match-card.logic';

describe('formatSetScore', () => {
  it('formata set comum sem tiebreak', () => {
    expect(formatSetScore({ player1: 6, player2: 4 })).toBe('6/4');
  });

  it('formata set com tiebreak — mostra placar do perdedor entre parênteses', () => {
    expect(
      formatSetScore({
        player1: 7,
        player2: 6,
        isTiebreak: true,
        tiebreakScore: { player1: 7, player2: 5 },
      }),
    ).toBe('7/6(5)');
  });

  it('formata set com tiebreak invertido', () => {
    expect(
      formatSetScore({
        player1: 6,
        player2: 7,
        isTiebreak: true,
        tiebreakScore: { player1: 5, player2: 7 },
      }),
    ).toBe('6/7(5)');
  });

  it('formata set 0/0', () => {
    expect(formatSetScore({ player1: 0, player2: 0 })).toBe('0/0');
  });

  it('formata set quando isTiebreak é true mas tiebreakScore é null', () => {
    expect(
      formatSetScore({ player1: 6, player2: 6, isTiebreak: true, tiebreakScore: null }),
    ).toBe('6/6');
  });
});

describe('formatGamePoints', () => {
  it('formata 0-0', () => {
    expect(formatGamePoints({ player1: 0, player2: 0 })).toBe('0-0');
  });

  it('formata 15-0', () => {
    expect(formatGamePoints({ player1: 1, player2: 0 })).toBe('15-0');
  });

  it('formata 30-15', () => {
    expect(formatGamePoints({ player1: 2, player2: 1 })).toBe('30-15');
  });

  it('formata 40-40', () => {
    expect(formatGamePoints({ player1: 3, player2: 3 })).toBe('40-40');
  });

  it('mostra AD quando advantage é player1', () => {
    expect(
      formatGamePoints({ player1: 3, player2: 3, advantage: 'player1' }),
    ).toBe('AD-40');
  });

  it('mostra AD quando advantage é player2', () => {
    expect(
      formatGamePoints({ player1: 3, player2: 3, advantage: 'player2' }),
    ).toBe('40-AD');
  });

  it('trata valores undefined como 0', () => {
    expect(formatGamePoints({})).toBe('0-0');
  });

  it('trata player1 como string (usa 0 como fallback)', () => {
    expect(formatGamePoints({ player1: '15', player2: 0 })).toBe('0-0');
  });

  it('limita valor numérico a 3 (índice para GAME_POINTS)', () => {
    expect(formatGamePoints({ player1: 5, player2: 0 })).toBe('40-0');
  });
});
