import { ScoringEngine } from '../engine';
import type { PointFlow } from '../types';

export function createEngine(format: 'BEST_OF_3' | 'SHORT_SET_2V2_NO_AD' = 'BEST_OF_3') {
  return new ScoringEngine({
    format,
    player1Id: 'player-1-id',
    player2Id: 'player-2-id',
    initialServerId: 'player-1-id',
  });
}

export function makePoint(engine: ScoringEngine, winnerId: string, type: string = 'WINNER') {
  const state = engine.getState();
  const serverId = state.server === 'player1' ? 'player-1-id' : 'player-2-id';
  const flow: PointFlow = { winnerId, type, serverId };
  return engine.applyPoint(flow);
}

export function playPoints(engine: ScoringEngine, winnerId: string, count: number, type: string = 'WINNER') {
  Array.from({ length: count }).forEach(() => {
    makePoint(engine, winnerId, type);
  });
}

export function winMatchStraight(engine: ScoringEngine, winnerId: string) {
  playPoints(engine, winnerId, 2 * 6 * 4);
}
