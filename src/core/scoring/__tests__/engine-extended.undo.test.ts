import { ScoringEngine } from '../engine';
import { createEngine, makePoint, playPoints } from './engine-extendedTestKit';

describe('ScoringEngine - undoLastPoint', () => {
  let engine: ScoringEngine;

  beforeEach(() => {
    engine = createEngine();
  });

  it('deve retornar null quando não há histórico', () => {
    expect(engine.undoLastPoint()).toBeNull();
  });

  it('deve restaurar estado anterior após undo', () => {
    makePoint(engine, 'player-1-id');
    makePoint(engine, 'player-1-id');
    const beforeUndo = engine.getState();

    engine.undoLastPoint();
    const afterUndo = engine.getState();

    expect(afterUndo.currentGame.player1).toBe(beforeUndo.currentGame.player1 - 1);
  });
});

describe('ScoringEngine - getHistoryLength', () => {
  let engine: ScoringEngine;

  beforeEach(() => {
    engine = createEngine();
  });

  it('deve retornar 0 no início', () => {
    expect(engine.getHistoryLength()).toBe(0);
  });

  it('deve incrementar ao aplicar pontos', () => {
    makePoint(engine, 'player-1-id');
    expect(engine.getHistoryLength()).toBe(1);
    makePoint(engine, 'player-2-id');
    expect(engine.getHistoryLength()).toBe(2);
  });
});

describe('ScoringEngine - undoLastPoint advanced scenarios', () => {
  let engine: ScoringEngine;

  beforeEach(() => {
    engine = createEngine();
  });

  it('deve restaurar estado de deuce após undo', () => {
    playPoints(engine, 'player-1-id', 3);
    playPoints(engine, 'player-2-id', 3);

    expect(engine.getState().currentGame.isDeuce).toBe(true);

    engine.undoLastPoint();
    const afterUndo = engine.getState();
    expect(afterUndo.currentGame.isDeuce).toBe(false);
    expect(afterUndo.currentGame.player1).toBe(3);
    expect(afterUndo.currentGame.player2).toBe(2);
  });

  it('deve restaurar vantagem após undo', () => {
    playPoints(engine, 'player-1-id', 3);
    playPoints(engine, 'player-2-id', 3);

    makePoint(engine, 'player-1-id');
    expect(engine.getState().currentGame.advantage).toBe('player1');

    engine.undoLastPoint();
    const state = engine.getState();
    expect(state.currentGame.isDeuce).toBe(true);
    expect(state.currentGame.advantage).toBeNull();
  });

  it('deve permitir múltiplos undos sequenciais', () => {
    playPoints(engine, 'player-1-id', 3);
    expect(engine.getState().currentGame.player1).toBe(3);

    engine.undoLastPoint();
    expect(engine.getState().currentGame.player1).toBe(2);

    engine.undoLastPoint();
    expect(engine.getState().currentGame.player1).toBe(1);

    engine.undoLastPoint();
    expect(engine.getState().currentGame.player1).toBe(0);
  });

  it('deve retornar null ao tentar undo em estado inicial', () => {
    expect(engine.undoLastPoint()).toBeNull();
  });

  it('deve retornar detalhes do ponto desfeito', () => {
    makePoint(engine, 'player-1-id', 'WINNER');
    const undone = engine.undoLastPoint();
    expect(undone).not.toBeNull();
    expect(undone?.point.type).toBe('WINNER');
    expect(undone?.point.winnerId).toBe('player-1-id');
  });
});
