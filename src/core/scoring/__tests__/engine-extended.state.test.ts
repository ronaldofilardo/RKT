import { ScoringEngine } from '../engine';
import { createEngine, makePoint, playPoints, winMatchStraight } from './engine-extendedTestKit';

describe('ScoringEngine - serialize/deserialize', () => {
  let engine: ScoringEngine;

  beforeEach(() => {
    engine = createEngine();
  });

  it('deve serializar e restaurar engine', () => {
    playPoints(engine, 'player-1-id', 5);

    const serialized = engine.serialize();
    const restored = ScoringEngine.fromSerialized({
      format: 'BEST_OF_3',
      player1Id: 'player-1-id',
      player2Id: 'player-2-id',
      initialServerId: 'player-1-id',
    }, serialized);

    expect(restored.getHistoryLength()).toBe(5);
  });

  it('deve restaurar estado finalizado', () => {
    winMatchStraight(engine, 'player-1-id');

    const serialized = engine.serialize();
    const restored = ScoringEngine.fromSerialized({
      format: 'BEST_OF_3',
      player1Id: 'player-1-id',
      player2Id: 'player-2-id',
      initialServerId: 'player-1-id',
    }, serialized);

    expect(restored.isFinished()).toBe(true);
    expect(restored.getWinner()).toBe('player1');
  });
});

describe('ScoringEngine - setStartedAt', () => {
  it('deve definir startedAt no estado', () => {
    const engine = createEngine();
    const timestamp = 1700000000000;
    engine.setStartedAt(timestamp);

    expect(engine.getState().startedAt).toBe(timestamp);
  });
});

describe('ScoringEngine - getPointHistory', () => {
  it('deve retornar histórico vazio inicialmente', () => {
    const engine = createEngine();
    expect(engine.getPointHistory()).toEqual([]);
  });

  it('deve adicionar pontos ao histórico', () => {
    const engine = createEngine();
    makePoint(engine, 'player-1-id');
    makePoint(engine, 'player-2-id');

    expect(engine.getPointHistory().length).toBe(2);
  });
});

describe('ScoringEngine - restorePointHistory', () => {
  it('deve restaurar histórico fornecido', () => {
    const engine = createEngine();
    makePoint(engine, 'player-1-id');
    const originalHistory = [...engine.getPointHistory()];

    engine.restorePointHistory(originalHistory);

    expect(engine.getHistoryLength()).toBe(originalHistory.length);
  });
});

describe('ScoringEngine - getServer', () => {
  it('deve retornar servidor inicial', () => {
    const engine = createEngine();
    expect(engine.getServer()).toBe('player1');
  });

  it('deve alternar servidor após game', () => {
    const engine = createEngine();
    playPoints(engine, 'player-1-id', 4);
    expect(engine.getServer()).toBe('player2');
  });
});

describe('ScoringEngine - isFinished', () => {
  it('deve retornar false no início', () => {
    const engine = createEngine();
    expect(engine.isFinished()).toBe(false);
  });

  it('deve retornar true após partida terminar', () => {
    const engine = createEngine();
    winMatchStraight(engine, 'player-1-id');

    expect(engine.isFinished()).toBe(true);
  });
});
