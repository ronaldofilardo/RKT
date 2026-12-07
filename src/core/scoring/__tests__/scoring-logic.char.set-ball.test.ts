/**
 * Split de scoring-logic.characterization.test.ts — describe "isSetBall":
 * set inexistente/fora dos limites, margem de 2 games e placares de set.
 * Asserções 1:1.
 */
import { isSetBall } from '../scoring-logic';
import { createBaseState, setScore } from './scoringLogicTestKit';

describe('isSetBall', () => {
  it('returns false when set does not exist', () => {
    const state = createBaseState({ sets: [] });
    expect(isSetBall(state, 1)).toBe(false);
  });

  it('returns false when setNumber is out of bounds', () => {
    const state = createBaseState({ sets: [setScore(5, 4)] });
    expect(isSetBall(state, 2)).toBe(false);
    expect(isSetBall(state, 0)).toBe(false);
  });

  it('returns true for player1 at 5-4 with game point (40-15)', () => {
    const state = createBaseState({ sets: [setScore(5, 4)], currentGame: { player1: 3, player2: 1, isDeuce: false, advantage: null } });
    expect(isSetBall(state, 1)).toBe(true);
  });

  it('returns false for player1 at 5-4 when 0-0 (not game point)', () => {
    const state = createBaseState({ sets: [setScore(5, 4)] });
    expect(isSetBall(state, 1)).toBe(false);
  });

  it('returns true for player2 at 4-5 with game point (15-40)', () => {
    const state = createBaseState({ sets: [setScore(4, 5)], currentGame: { player1: 1, player2: 3, isDeuce: false, advantage: null } });
    expect(isSetBall(state, 1)).toBe(true);
  });

  it('returns true for player1 at 6-4 with game point (40-0)', () => {
    const state = createBaseState({ sets: [setScore(6, 4)], currentGame: { player1: 3, player2: 0, isDeuce: false, advantage: null } });
    expect(isSetBall(state, 1)).toBe(true);
  });

  it('returns true for player2 at 4-6 with game point (0-40)', () => {
    const state = createBaseState({ sets: [setScore(4, 6)], currentGame: { player1: 0, player2: 3, isDeuce: false, advantage: null } });
    expect(isSetBall(state, 1)).toBe(true);
  });

  it('returns false at 5-5', () => {
    const state = createBaseState({ sets: [setScore(5, 5)], currentGame: { player1: 3, player2: 0, isDeuce: false, advantage: null } });
    expect(isSetBall(state, 1)).toBe(false);
  });

  it('returns true at 6-5 when player1 has game point (40-0)', () => {
    const state = createBaseState({ sets: [setScore(6, 5)], currentGame: { player1: 3, player2: 0, isDeuce: false, advantage: null } });
    expect(isSetBall(state, 1)).toBe(true);
  });

  it('returns true at 5-6 when player2 has game point (0-40)', () => {
    const state = createBaseState({ sets: [setScore(5, 6)], currentGame: { player1: 0, player2: 3, isDeuce: false, advantage: null } });
    expect(isSetBall(state, 1)).toBe(true);
  });
});
