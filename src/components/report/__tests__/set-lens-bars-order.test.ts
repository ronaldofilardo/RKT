import { computeAdvancedStats } from '@/core/report/compute-stats';
import type { TimelinePoint } from '@/core/scoring/types';
import { buildComparativeBars } from '../advanced-stats-set-lens-bars';

function point(n: number, overrides: Partial<TimelinePoint> = {}): TimelinePoint {
  return {
    pointNumber: n,
    server: 'player1',
    receiver: 'player2',
    serverScore: '0',
    receiverScore: '0',
    setNumber: 1,
    gameNumber: 1,
    gamesScore: { player1: 0, player2: 0 },
    winner: 'PLAYER_1',
    isBreakPoint: false,
    isGamePoint: false,
    isSetPoint: false,
    isMatchPoint: false,
    isTiebreak: false,
    type: 'WINNER',
    firstServeIn: true,
    isSecondServe: false,
    secondServeIn: false,
    rallyLength: 3,
    ...overrides,
  };
}

describe('buildComparativeBars — ordenação de linhas do Set Lens', () => {
  it('coloca Pontos Totais em 1º, Total de Erros antes de ENF/EF e Agressividade/Consistência por último (sem resiliência)', () => {
    const fs = computeAdvancedStats([point(1), point(2, { winner: 'PLAYER_2', type: 'UNFORCED_ERROR' })]);
    const labels = buildComparativeBars(fs.setBreakdown[0], fs).map((r) => r.label);

    expect(labels).toEqual([
      'Pontos Totais',
      'Games Ganhos',
      'Winners',
      'Total de Erros (ENF + EF)',
      'Erros Não Forçados (ENF)',
      'Erros Forçados (EF)',
      'Aces',
      '1º Saque em Quadra',
      '% pontos ganhos com 1º saque',
      '2º Saque em Quadra',
      '% pontos ganhos com 2º saque',
      '% pontos ganhos dev. 1º saque',
      '% pontos ganhos dev. 2º saque',
      'Agressividade',
      'Consistência',
    ]);
  });

  it('mantém Agressividade e Consistência como as duas últimas linhas mesmo quando Resiliência existe', () => {
    const fs = computeAdvancedStats([point(1)]);
    fs.serve.player1.resiliencePct = 50;
    const labels = buildComparativeBars(fs.setBreakdown[0], fs).map((r) => r.label);

    expect(labels[0]).toBe('Pontos Totais');
    expect(labels.slice(-3)).toEqual(['Resiliência', 'Agressividade', 'Consistência']);
  });
});
