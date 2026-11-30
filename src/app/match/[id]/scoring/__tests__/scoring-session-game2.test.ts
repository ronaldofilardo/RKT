import { deriveGame2Selection } from '../scoring-session-game2.logic';
import { deriveDoublesSetStartSelection } from '../scoring-session-doubles-set.logic';

const baseMatch = {
  matchType: 'DOUBLES',
  format: 'BEST_OF_3',
  player1: { id: 'p1', name: 'A1' },
  player1Partner: { id: 'p1p', name: 'A2' },
  player2: { id: 'p2', name: 'B1' },
  player2Partner: { id: 'p2p', name: 'B2' },
} as any;

const makeDerived = (sets: Array<{ player1: number; player2: number }>) => ({
  isFinished: false,
  effectiveScoreState: {
    sets,
    server: 'player2',
    currentGame: { player1: 0, player2: 0, secondServe: false },
  },
}) as any;

describe('deriveGame2Selection', () => {
  it('abre ao final do 1º game em sets regulares', () => {
    const res = deriveGame2Selection(baseMatch, makeDerived([{ player1: 1, player2: 0 }]), null, new Set());
    expect(res.showGame2Modal).toBe(true);
    expect(res.servingSide).toBe('player2');
    expect(res.receivingSide).toBe('player1');
  });

  it('não abre em MATCH_TB_10 nem no set decisivo de BEST_OF_3_MATCH_TB ou BEST_OF_5_MATCH_TB', () => {
    const mtb10 = { ...baseMatch, format: 'MATCH_TB_10' };
    expect(deriveGame2Selection(mtb10, makeDerived([{ player1: 0, player2: 0 }]), null, new Set()).showGame2Modal).toBe(false);

    const bo3Mtb = { ...baseMatch, format: 'BEST_OF_3_MATCH_TB' };
    const set3 = makeDerived([{ player1: 6, player2: 4 }, { player1: 4, player2: 6 }, { player1: 0, player2: 0 }]);
    expect(deriveGame2Selection(bo3Mtb, set3, null, new Set()).showGame2Modal).toBe(false);

    const bo5Mtb = { ...baseMatch, format: 'BEST_OF_5_MATCH_TB' };
    const set5 = makeDerived([
      { player1: 6, player2: 4 }, { player1: 4, player2: 6 },
      { player1: 6, player2: 4 }, { player1: 4, player2: 6 },
      { player1: 0, player2: 0 },
    ]);
    expect(deriveGame2Selection(bo5Mtb, set5, null, new Set()).showGame2Modal).toBe(false);
  });

  it('abre ao final do 1º game do 2º set em BEST_OF_3_MATCH_TB e BEST_OF_5_MATCH_TB', () => {
    const bo3Mtb = { ...baseMatch, format: 'BEST_OF_3_MATCH_TB' };
    const set2 = makeDerived([{ player1: 6, player2: 4 }, { player1: 1, player2: 0 }]);
    expect(deriveGame2Selection(bo3Mtb, set2, null, new Set([0])).showGame2Modal).toBe(true);
  });

  it('abre ao final do 1º game jogado em SHORT_SET_2V2_NO_AD (3-2 após início 2-2)', () => {
    const shortSet = { ...baseMatch, format: 'SHORT_SET_2V2_NO_AD' };
    const set1 = makeDerived([{ player1: 3, player2: 2 }]);
    expect(deriveGame2Selection(shortSet, set1, null, new Set()).showGame2Modal).toBe(true);
  });
});

describe('deriveDoublesSetStartSelection', () => {
  it('não abre Formação Inicial de Duplas automaticamente entre sets (ocorre somente ao iniciar a partida)', () => {
    const derivedEndOfSet1 = {
      isFinished: false,
      effectiveScoreState: {
        sets: [{ player1: 6, player2: 3, isTiebreak: false, tiebreakScore: null }],
        setsWon: { player1: 1, player2: 0 },
        currentGame: { player1: 0, player2: 0, secondServe: false },
      },
    } as any;

    const res = deriveDoublesSetStartSelection(baseMatch, derivedEndOfSet1, null, false, new Set());
    expect(res.showArrangementModal).toBe(false);
  });
});
