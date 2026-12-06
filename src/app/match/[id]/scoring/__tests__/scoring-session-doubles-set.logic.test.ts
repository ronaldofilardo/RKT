import { deriveDoublesSetStartSelection } from '../scoring-session-doubles-set.logic';

describe('deriveDoublesSetStartSelection', () => {
  const baseMatch = {
    id: 'm1',
    matchType: 'DOUBLES',
    player1: { id: 'p1', name: 'P1' },
    player1Partner: { id: 'p1p', name: 'P1P' },
    player2: { id: 'p2', name: 'P2' },
    player2Partner: { id: 'p2p', name: 'P2P' },
  } as any;

  const createDerived = (sets: Array<{ player1: number; player2: number }>, gamePoints = { player1: 0, player2: 0 }) => ({
    effectiveScoreState: {
      sets,
      currentGame: { ...gamePoints, secondServe: false },
    },
    isFinished: false,
  } as any);

  it('não deve disparar no Set 1 (currentSetIndex === 0)', () => {
    const derived = createDerived([{ player1: 0, player2: 0 }]);
    const result = deriveDoublesSetStartSelection(baseMatch, derived, null, false, new Set());
    expect(result.showArrangementModal).toBe(false);
  });

  it('não deve disparar se for jogo de simples', () => {
    const singlesMatch = { ...baseMatch, matchType: 'SINGLES' };
    const derived = createDerived([{ player1: 6, player2: 4 }, { player1: 0, player2: 0 }]);
    const result = deriveDoublesSetStartSelection(singlesMatch, derived, null, false, new Set());
    expect(result.showArrangementModal).toBe(false);
  });

  it('não deve disparar enquanto o SetSummaryModal estiver aberto', () => {
    const derived = createDerived([{ player1: 6, player2: 4 }, { player1: 0, player2: 0 }]);
    const result = deriveDoublesSetStartSelection(baseMatch, derived, null, true, new Set());
    expect(result.showArrangementModal).toBe(false);
  });

  it('deve disparar no início do Set 2 após fechar o SetSummaryModal', () => {
    const derived = createDerived([{ player1: 6, player2: 4 }, { player1: 0, player2: 0 }]);
    const result = deriveDoublesSetStartSelection(baseMatch, derived, null, false, new Set());
    expect(result.showArrangementModal).toBe(true);
    expect(result.currentSetIndex).toBe(1);
  });

  it('não deve disparar se pontos já foram jogados no Set 2', () => {
    const derived = createDerived([{ player1: 6, player2: 4 }, { player1: 0, player2: 0 }], { player1: 15, player2: 0 });
    const result = deriveDoublesSetStartSelection(baseMatch, derived, null, false, new Set());
    expect(result.showArrangementModal).toBe(false);
  });

  it('não deve disparar se já foi dispensado para o set atual', () => {
    const derived = createDerived([{ player1: 6, player2: 4 }, { player1: 0, player2: 0 }]);
    const result = deriveDoublesSetStartSelection(baseMatch, derived, null, false, new Set([1]));
    expect(result.showArrangementModal).toBe(false);
  });

  it('deve disparar no início do Set 2 mesmo em estado legado sem set vazio empilhado', () => {
    const derived = {
      effectiveScoreState: {
        sets: [{ player1: 6, player2: 4 }],
        setsWon: { player1: 1, player2: 0 },
        currentGame: { player1: 0, player2: 0, secondServe: false },
      },
      isFinished: false,
    } as any;
    const result = deriveDoublesSetStartSelection(baseMatch, derived, null, false, new Set());
    expect(result.showArrangementModal).toBe(true);
    expect(result.currentSetIndex).toBe(1);
  });

  it('deve disparar no início do Match Tie-Break decisivo (3º set 0-0)', () => {
    const mtbMatch = { ...baseMatch, format: 'BEST_OF_3_MATCH_TB' };
    const derived = {
      effectiveScoreState: {
        sets: [
          { player1: 6, player2: 4 },
          { player1: 4, player2: 6 },
          { player1: 0, player2: 0, isTiebreak: true, tiebreakScore: { player1: 0, player2: 0 } },
        ],
        setsWon: { player1: 1, player2: 1 },
        currentGame: { player1: 0, player2: 0, secondServe: false },
      },
      isSuperTiebreak: true,
      isFinished: false,
    } as any;
    const result = deriveDoublesSetStartSelection(mtbMatch, derived, null, false, new Set());
    expect(result.showArrangementModal).toBe(true);
    expect(result.currentSetIndex).toBe(2);
  });

  it('não deve disparar no Match Tie-Break após o primeiro ponto', () => {
    const mtbMatch = { ...baseMatch, format: 'BEST_OF_3_MATCH_TB' };
    const derived = {
      effectiveScoreState: {
        sets: [
          { player1: 6, player2: 4 },
          { player1: 4, player2: 6 },
          { player1: 0, player2: 0, isTiebreak: true, tiebreakScore: { player1: 1, player2: 0 } },
        ],
        setsWon: { player1: 1, player2: 1 },
        currentGame: { player1: 0, player2: 0, secondServe: false },
      },
      isSuperTiebreak: true,
      isFinished: false,
    } as any;
    const result = deriveDoublesSetStartSelection(mtbMatch, derived, null, false, new Set());
    expect(result.showArrangementModal).toBe(false);
  });
});
