import { ScoringEngine } from '../engine';
import { createEngine, makePoint, playPoints, winMatchStraight } from './engine-extendedTestKit';

describe('ScoringEngine - Basic Operations', () => {
  let engine: ScoringEngine;

  beforeEach(() => {
    engine = createEngine();
  });

  describe('getState', () => {
    it('deve retornar estado inicial com sets vazios', () => {
      const state = engine.getState();
      expect(state.sets).toEqual([]);
      expect(state.currentGame.player1).toBe(0);
      expect(state.currentGame.player2).toBe(0);
      expect(state.server).toBe('player1');
      expect(state.isFinished).toBe(false);
    });

    it('deve retornar winner como null no início', () => {
      expect(engine.getWinner()).toBeNull();
    });
  });

  describe('applyPoint', () => {
    it('deve incrementar score do jogador que venceu', () => {
      makePoint(engine, 'player-1-id');
      expect(engine.getState().currentGame.player1).toBe(1);
    });

    it('deve alternar servidor após cada game', () => {
      playPoints(engine, 'player-1-id', 4);
      expect(engine.getState().server).toBe('player2');

      playPoints(engine, 'player-2-id', 4);
      expect(engine.getState().server).toBe('player1');
    });
  });
});

describe('ScoringEngine - Basic Game Win', () => {
  let engine: ScoringEngine;

  beforeEach(() => {
    engine = createEngine();
  });

  it('deve vencer game com 4 pontos', () => {
    playPoints(engine, 'player-1-id', 4);

    const state = engine.getState();
    expect(state.sets[0].player1).toBe(1);
    expect(state.currentGame.player1).toBe(0);
  });

  it('deve marcar isFinished ao vencer partida', () => {
    winMatchStraight(engine, 'player-1-id');

    expect(engine.isFinished()).toBe(true);
    expect(engine.getWinner()).toBe('player1');
  });
});

describe('ScoringEngine - Format SHORT_SET_2V2_NO_AD', () => {
  it('deve criar engine com formato NO_AD', () => {
    const engine = createEngine('SHORT_SET_2V2_NO_AD');
    const state = engine.getState();
    // Sets Curtos 2/2: o set 1 já nasce em 2-2
    expect(state.sets).toEqual([{ player1: 2, player2: 2, isTiebreak: false, tiebreakScore: null }]);
    expect(state.isFinished).toBe(false);
  });
});

describe('ScoringEngine - Deuce', () => {
  let engine: ScoringEngine;

  beforeEach(() => {
    engine = createEngine();
  });

  it('deve entrar em deuce quando ambos têm 3 pontos', () => {
    playPoints(engine, 'player-1-id', 3);
    playPoints(engine, 'player-2-id', 3);

    expect(engine.getState().currentGame.isDeuce).toBe(true);
  });
});
