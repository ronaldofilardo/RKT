import { applyTiebreakPoint } from '../tiebreak';
import { createBaseState, createConfig } from './tiebreakTestKit';

describe('applyTiebreakPoint - regras básicas', () => {
  it('deve incrementar pontos do player1', () => {
    const result = applyTiebreakPoint(createBaseState(), 'player1', createConfig());
    expect(result.sets[0].tiebreakScore!.player1).toBe(1);
    expect(result.sets[0].tiebreakScore!.player2).toBe(0);
  });

  it('deve incrementar pontos do player2', () => {
    const result = applyTiebreakPoint(createBaseState(), 'player2', createConfig());
    expect(result.sets[0].tiebreakScore!.player1).toBe(0);
    expect(result.sets[0].tiebreakScore!.player2).toBe(1);
  });

  it('deve alternar servidor a cada 2 pontos no total', () => {
    const config = createConfig();
    const r1 = applyTiebreakPoint(createBaseState(), 'player1', config);
    expect(r1.server).toBe('player2');
    const r2 = applyTiebreakPoint(r1, 'player1', config);
    expect(r2.server).toBe('player2');
  });

  it('deve manter servidor original quando total é par', () => {
    const config = createConfig();
    const r1 = applyTiebreakPoint(createBaseState({ server: 'player1' }), 'player1', config);
    expect(r1.server).toBe('player2');
    const r2 = applyTiebreakPoint(r1, 'player1', config);
    expect(r2.server).toBe('player2');
  });

  it('deve finalizar set quando player1 atinge 7 com 2+ pontos de vantagem', () => {
    const state = createBaseState({
      sets: [{ player1: 6, player2: 6, isTiebreak: true, tiebreakScore: { player1: 6, player2: 5 } }],
      setsWon: { player1: 1, player2: 0 },
    });
    const result = applyTiebreakPoint(state, 'player1', createConfig());
    expect(result.isFinished).toBe(true);
    expect(result.winner).toBe('player1');
  });

  it('deve finalizar set quando player2 atinge 7 com 2+ pontos de vantagem', () => {
    const state = createBaseState({
      sets: [{ player1: 6, player2: 6, isTiebreak: true, tiebreakScore: { player1: 5, player2: 6 } }],
      setsWon: { player1: 0, player2: 1 },
    });
    const result = applyTiebreakPoint(state, 'player2', createConfig());
    expect(result.isFinished).toBe(true);
    expect(result.winner).toBe('player2');
  });

  it('NÃO deve finalizar com 7-6 (diferença de apenas 1)', () => {
    const state = createBaseState({
      sets: [{ player1: 6, player2: 6, isTiebreak: true, tiebreakScore: { player1: 5, player2: 6 } }],
    });
    const result = applyTiebreakPoint(state, 'player1', createConfig());
    expect(result.isFinished).toBe(false);
    expect(result.sets[0].tiebreakScore!.player1).toBe(6);
    expect(result.sets[0].tiebreakScore!.player2).toBe(6);
  });

  it('deve continuar além de 7 quando placar está empatado', () => {
    const state = createBaseState({
      sets: [{ player1: 6, player2: 6, isTiebreak: true, tiebreakScore: { player1: 6, player2: 6 } }],
    });
    const result = applyTiebreakPoint(state, 'player1', createConfig());
    expect(result.isFinished).toBe(false);
    expect(result.sets[0].tiebreakScore!.player1).toBe(7);
  });

  it('deve funcionar com tiebreakScore nulo no set (default 0-0)', () => {
    const state = createBaseState({
      sets: [{ player1: 6, player2: 6, isTiebreak: true, tiebreakScore: null }],
    });
    const result = applyTiebreakPoint(state, 'player1', createConfig());
    expect(result.sets[0].tiebreakScore!.player1).toBe(1);
  });
});
