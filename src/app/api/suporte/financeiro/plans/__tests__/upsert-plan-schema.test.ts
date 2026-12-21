import { UpsertPlanSchema } from '../plans.logic';

describe('UpsertPlanSchema (público RESPONSAVEL)', () => {
  it('aceita plano FAMILY com público RESPONSAVEL e cota de 3 dependentes', () => {
    const parsed = UpsertPlanSchema.safeParse({
      tierCode: 'FAMILY',
      name: 'Família',
      target: 'RESPONSAVEL',
      monthlyPrice: 29.99,
      yearlyPrice: 299.99,
      quotaAthletes: 3,
      quotaCoaches: 0,
      tooltip: 'Responsável + até 3 dependentes independentes.',
    });

    expect(parsed.success).toBe(true);
  });

  it('aceita plano RESPONSAVEL_PRO com público RESPONSAVEL e cota 0', () => {
    const parsed = UpsertPlanSchema.safeParse({
      tierCode: 'RESPONSAVEL_PRO',
      name: 'Responsável Pro',
      target: 'RESPONSAVEL',
      monthlyPrice: 19.99,
      yearlyPrice: 199.99,
      quotaAthletes: 0,
      quotaCoaches: 0,
    });

    expect(parsed.success).toBe(true);
  });
});
