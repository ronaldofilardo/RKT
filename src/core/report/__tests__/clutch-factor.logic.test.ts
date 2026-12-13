import { evaluateClutchFactor } from '../clutch-factor.logic';

describe('evaluateClutchFactor', () => {
  it('retorna amostra insuficiente quando há menos de 5 game points', () => {
    const result = evaluateClutchFactor(75, 4, 20, 40);
    expect(result.status).toBe('INSUFFICIENT_SAMPLE');
    expect(result.label).toBe('Amostra insuficiente');
    expect(result.deltaPp).toBeNull();
  });

  it('identifica jogador clutch quando supera a média geral em >= 5 pp', () => {
    const result = evaluateClutchFactor(60, 5, 25, 50);
    expect(result.status).toBe('CLUTCH');
    expect(result.label).toBe('Joga bem nos decisivos');
    expect(result.deltaPp).toBeCloseTo(10, 2);
  });

  it('identifica queda nos decisivos quando fica <= -5 pp abaixo da média geral', () => {
    const result = evaluateClutchFactor(40, 6, 30, 50);
    expect(result.status).toBe('DROP');
    expect(result.label).toBe('Cai nos decisivos');
    expect(result.deltaPp).toBeCloseTo(-20, 2);
  });

  it('classifica como neutro dentro da margem de ±5 pp', () => {
    const result = evaluateClutchFactor(53, 6, 25, 50);
    expect(result.status).toBe('NEUTRAL');
    expect(result.label).toBe('Neutro');
    expect(result.deltaPp).toBeCloseTo(3, 2);
  });
});
