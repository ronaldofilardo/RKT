import { doesPlanCoverTarget, resolvePlanTarget } from '../plan-target-rules';

describe('plan-target-rules (RESPONSAVEL e FAMILY)', () => {
  it.each([
    ['RESPONSAVEL_PRO', 'RESPONSAVEL'],
    ['FAMILY', 'RESPONSAVEL'],
    ['RESPONSAVEL_PLUS', 'RESPONSAVEL'],
  ])('resolvePlanTarget mapeia %s para %s', (tier, expected) => {
    expect(resolvePlanTarget(tier)).toBe(expected);
  });

  it('COACH_START cobre RESPONSAVEL, ATLETA_INDEPENDENTE e TREINADOR_PARTICULAR', () => {
    expect(doesPlanCoverTarget('COACH_START', 'RESPONSAVEL')).toBe(true);
    expect(doesPlanCoverTarget('COACH_START', 'ATLETA_INDEPENDENTE')).toBe(true);
    expect(doesPlanCoverTarget('COACH_START', 'TREINADOR_PARTICULAR')).toBe(true);
  });

  it('RESPONSAVEL_PRO e FAMILY cobrem apenas RESPONSAVEL', () => {
    expect(doesPlanCoverTarget('RESPONSAVEL_PRO', 'RESPONSAVEL')).toBe(true);
    expect(doesPlanCoverTarget('FAMILY', 'RESPONSAVEL')).toBe(true);
    expect(doesPlanCoverTarget('FAMILY', 'TREINADOR_PARTICULAR')).toBe(false);
    expect(doesPlanCoverTarget('RESPONSAVEL_PRO', 'GESTOR_CT')).toBe(false);
    expect(doesPlanCoverTarget('ATLETA_PRO', 'RESPONSAVEL')).toBe(false);
  });
});
