import { BILLING_PLANS } from '@/core/billing/billing-plans';
import type { PlanDefinition } from '@/types/billing';
import { buildPlanFranchiseLines } from '../signup-plan-franchise.logic';

function getPlan(id: string): PlanDefinition {
  const found = BILLING_PLANS.find((p) => p.id === id);
  return found as PlanDefinition;
}

describe('buildPlanFranchiseLines', () => {
  test.each<[string, string]>([
    ['ATLETA_PRO', '1 atleta ativo · Partidas ilimitadas'],
    ['COACH_START', '1 treinador + até 5 atletas ativos'],
    ['COACH_PRO', '1 treinador + até 10 atletas ativos'],
    ['RESPONSAVEL_PRO', 'Anotação ilimitada pelo responsável · Supervisão ECA'],
    ['FAMILY', 'Responsável + até 3 dependentes (Atleta Pro)'],
    ['CT_PERFORMANCE', 'Até 5 treinadores + 25 atletas ativos'],
    ['CT_FULL', 'Até 10 treinadores + 50 atletas ativos'],
  ])('inclui franquia principal para %s', (planId, expectedLine) => {
    const lines = buildPlanFranchiseLines(getPlan(planId));
    expect(lines[0]).toBe(expectedLine);
    expect(lines.length).toBeLessThanOrEqual(3);
  });

  it('exibe excedentes para planos de treinador e academia', () => {
    expect(buildPlanFranchiseLines(getPlan('COACH_PRO'))).toContain('Atleta extra: +R$ 7,90/mês');
    expect(buildPlanFranchiseLines(getPlan('CT_PERFORMANCE'))).toContain(
      'Treinador extra: +R$ 49,90 | Atleta extra: +R$ 5,90',
    );
  });

  it('complementa com fallback canônico quando o banco tem apenas 1 feature genérica', () => {
    const incompleteDbPlan: PlanDefinition = {
      ...getPlan('FAMILY'),
      features: [{ title: 'Anotação de partidas', included: true }],
    };

    const lines = buildPlanFranchiseLines(incompleteDbPlan);

    expect(lines).toEqual([
      'Responsável + até 3 dependentes (Atleta Pro)',
      'Criação e anotação ilimitada pelo responsável',
      'Supervisão ECA e acompanhamento ao vivo',
    ]);
  });
});
