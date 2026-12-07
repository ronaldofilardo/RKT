import { isSetComplete } from '../set-completion-check.logic';
import { validateMatchTiebreak, validateMatchTiebreakInput } from '../edit-score-match-tiebreak';
import { parsePointValue } from '../point.logic';
import { canChangeServerInMatch } from '../singles-server-guard.logic';
import { isInitialServerCorrectionWindow } from '../engine-server-fix.logic';
import { deriveArrangementFromGames } from '../doubles-arrangement';
import type { ScoringEngineConfig, ScoringState } from '../types';

const baseConfig = (format: ScoringEngineConfig['format']): ScoringEngineConfig => ({
  format,
  player1Id: 'p1',
  player2Id: 'p2',
  initialServerId: 'p1',
});

const stateAt = (sets: ScoringState['sets']): ScoringState => ({
  sets,
  currentGame: { player1: 0, player2: 0, isDeuce: false, advantage: null },
  setsWon: { player1: 0, player2: 0 },
  server: 'player1',
  isFinished: false,
});

describe('Onda 3 - Regras de formato e validação', () => {
  test('PRO_SET_8 reconhece set concluído em 10-9 com tiebreakScore', () => {
    const config = baseConfig('PRO_SET_8');
    const set = { player1: 10, player2: 9, isTiebreak: false, tiebreakScore: { player1: 7, player2: 5 } };
    expect(isSetComplete(set, { player1: 0, player2: 0 }, config, [set])).toBe(true);
  });

  test.each([
    [14, 9],
    [50, 0],
    [11, 2],
  ])('rejeita placar impossível de Match Tiebreak (%i-%i)', (p1Points, p2Points) => {
    expect(validateMatchTiebreakInput({ p1Points, p2Points }).isValid).toBe(false);
    expect(validateMatchTiebreak(p1Points, p2Points).isValid).toBe(false);
  });

  test('parsePointValue mapeia valores numéricos 15, 30 e 40 para índices 1, 2 e 3', () => {
    expect(parsePointValue(15)).toBe(1);
    expect(parsePointValue(30)).toBe(2);
    expect(parsePointValue(40)).toBe(3);
  });

  test('SHORT_SET_2V2_NO_AD permite troca de sacador com set inicial em 2-2 sem games jogados', () => {
    const config = baseConfig('SHORT_SET_2V2_NO_AD');
    const s = stateAt([{ player1: 2, player2: 2, isTiebreak: false, tiebreakScore: null }]);
    expect(canChangeServerInMatch({ matchType: 'SINGLES', scoreState: s, format: 'SHORT_SET_2V2_NO_AD' })).toBe(true);
    expect(isInitialServerCorrectionWindow(s, config)).toBe(true);
  });

  test('SHORT_SET_2V2_NO_AD bloqueia troca e janela após 1 game concluído (3-2)', () => {
    const config = baseConfig('SHORT_SET_2V2_NO_AD');
    const s = stateAt([{ player1: 3, player2: 2, isTiebreak: false, tiebreakScore: null }]);
    expect(canChangeServerInMatch({ matchType: 'SINGLES', scoreState: s, format: 'SHORT_SET_2V2_NO_AD' })).toBe(false);
    expect(isInitialServerCorrectionWindow(s, config)).toBe(false);
  });

  test('deriveArrangementFromGames considera initialServer player2 após 1 game', () => {
    const initial = {
      serveOrder: { player1: ['p1a', 'p1b'] as [string, string], player2: ['p2a', 'p2b'] as [string, string] },
      serveIndex: { player1: 0 as const, player2: 0 as const },
      receiveDeuce: { player1: 'p1a', player2: 'p2a' },
    };
    const arr = deriveArrangementFromGames(1, initial, 'player2');
    expect(arr.serveIndex).toEqual({ player1: 0, player2: 1 });
  });
});
