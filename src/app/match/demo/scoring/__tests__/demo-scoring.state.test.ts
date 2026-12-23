import {
  awardDemoPoint,
  createInitialDemoState,
  formatDemoPoint,
  recordDemoServeFault,
  undoDemoState,
} from '../demo-scoring.state';

describe('demo-scoring.state', () => {
  it('inicia com placar de demonstração e histórico vazio', () => {
    const state = createInitialDemoState();
    expect(state.games1).toBe(2);
    expect(state.games2).toBe(1);
    expect(state.pts1).toBe(0);
    expect(state.server).toBe(1);
    expect(state.serveStep).toBe('none');
    expect(state.history).toHaveLength(0);
  });

  it('formata pontos de tênis até 40', () => {
    expect([0, 1, 2, 3, 4].map(formatDemoPoint)).toEqual(['0', '15', '30', '40', '40']);
  });

  it('soma ponto e fecha game trocando o sacador', () => {
    const s1 = awardDemoPoint(createInitialDemoState(), 1, 'Ace');
    expect(s1.pts1).toBe(1);
    expect(s1.history).toHaveLength(1);

    const atForty = { ...s1, pts1: 3 };
    const won = awardDemoPoint(atForty, 1, 'Winner');
    expect(won.games1).toBe(3);
    expect(won.pts1).toBe(0);
    expect(won.pts2).toBe(0);
    expect(won.server).toBe(2);
  });

  it('converte falta no 2º saque em dupla falta e ponto para o recebedor', () => {
    const firstFault = recordDemoServeFault(createInitialDemoState(), 'out');
    expect(firstFault.serveStep).toBe('second');
    expect(firstFault.pts2).toBe(0);

    const doubleFault = recordDemoServeFault(firstFault, 'net');
    expect(doubleFault.serveStep).toBe('none');
    expect(doubleFault.pts2).toBe(1);
    expect(doubleFault.lastEvent).toContain('Dupla falta');
  });

  it('desfaz a última ação restaurando o estado anterior', () => {
    const initial = createInitialDemoState();
    const afterAce = awardDemoPoint(initial, 1, 'Ace');
    const undone = undoDemoState(afterAce);
    expect(undone.pts1).toBe(0);
    expect(undone.history).toHaveLength(0);
    expect(undoDemoState(initial)).toEqual(initial);
  });
});
