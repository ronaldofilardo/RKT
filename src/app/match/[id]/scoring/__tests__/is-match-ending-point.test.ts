import { isMatchEndingPoint, checkMatchPoint, checkSetPoint } from '../scoring-point-checks.logic';
import type { ScoringState } from '@/core/scoring/scoring-state.types';

const baseState: ScoringState = {
  sets: [{ player1: 5, player2: 4, isTiebreak: false }],
  currentGame: { player1: 3, player2: 2, isDeuce: false, advantage: null, secondServe: false },
  setsWon: { player1: 1, player2: 0 },
  server: 'player1',
  isFinished: false,
  winner: null,
  startedAt: null,
  secondServe: false,
};

describe('isMatchEndingPoint', () => {
  it('retorna true quando o jogador que tem match point vence o ponto decisivo', () => {
    // player1 tem 40-30 no 5-4, 1 set a 0 em melhor de 3 -> match point
    expect(isMatchEndingPoint(baseState, 'player1', 'BEST_OF_3')).toBe(true);
  });

  it('retorna false quando o adversário vence o ponto (apenas defende o match point)', () => {
    // player2 ganha o ponto (leva a 40-40) -> jogo continua
    expect(isMatchEndingPoint(baseState, 'player2', 'BEST_OF_3')).toBe(false);
  });

  it('retorna false se o estado já estiver finalizado', () => {
    expect(isMatchEndingPoint({ ...baseState, isFinished: true }, 'player1', 'BEST_OF_3')).toBe(false);
  });

  it('retorna false em 40-40 (deuce sem vantagem) em formato BEST_OF_3 com 5x2', () => {
    const deuceAt5x2: ScoringState = {
      ...baseState,
      sets: [{ player1: 5, player2: 2, isTiebreak: false }],
      currentGame: { player1: 3, player2: 3, isDeuce: true, advantage: null, secondServe: false },
    };
    expect(isMatchEndingPoint(deuceAt5x2, 'player1', 'BEST_OF_3')).toBe(false);
    expect(checkMatchPoint(deuceAt5x2, 'BEST_OF_3')).toBe(false);
    expect(checkSetPoint(deuceAt5x2, 'BEST_OF_3')).toBe(false);
  });

  it('retorna true somente para quem tem ADV em formato BEST_OF_3 com 5x2', () => {
    const advP1At5x2: ScoringState = {
      ...baseState,
      sets: [{ player1: 5, player2: 2, isTiebreak: false }],
      currentGame: { player1: 3, player2: 3, isDeuce: true, advantage: 'player1', secondServe: false },
    };
    expect(isMatchEndingPoint(advP1At5x2, 'player1', 'BEST_OF_3')).toBe(true);
    expect(isMatchEndingPoint(advP1At5x2, 'player2', 'BEST_OF_3')).toBe(false);
  });

  it('retorna true em 40-40 (ponto decisivo) em formato BEST_OF_3_NO_AD com 5x2', () => {
    const noAdAt5x2: ScoringState = {
      ...baseState,
      sets: [{ player1: 5, player2: 2, isTiebreak: false }],
      currentGame: { player1: 3, player2: 3, isDeuce: true, advantage: null, secondServe: false },
    };
    expect(isMatchEndingPoint(noAdAt5x2, 'player1', 'BEST_OF_3_NO_AD')).toBe(true);
  });
});
