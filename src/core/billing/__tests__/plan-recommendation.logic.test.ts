import { BILLING_PLANS } from '../billing-plans';
import {
  getRecommendedPlanIdForTarget,
  resolveSelectedPlanId,
} from '../plan-recommendation.logic';
import type { BillingTarget, PlanTier } from '@/types/billing';

describe('plan-recommendation.logic', () => {
  test.each<[BillingTarget | null, PlanTier | null]>([
    ['ATLETA_INDEPENDENTE', 'ATLETA_PRO'],
    ['TREINADOR_PARTICULAR', 'COACH_PRO'],
    ['RESPONSAVEL', 'FAMILY'],
    ['GESTOR_CT', 'CT_PERFORMANCE'],
    [null, null],
  ])('getRecommendedPlanIdForTarget(%s) retorna %s', (target, expected) => {
    expect(getRecommendedPlanIdForTarget(target, BILLING_PLANS)).toBe(expected);
  });

  it('resolveSelectedPlanId usa recomendado quando seleção atual é null', () => {
    expect(resolveSelectedPlanId('TREINADOR_PARTICULAR', null)).toBe('COACH_PRO');
  });

  it('resolveSelectedPlanId substitui plano de outro perfil pelo recomendado', () => {
    expect(resolveSelectedPlanId('GESTOR_CT', 'ATLETA_PRO')).toBe('CT_PERFORMANCE');
  });

  it('resolveSelectedPlanId preserva seleção válida do mesmo perfil', () => {
    expect(resolveSelectedPlanId('RESPONSAVEL', 'RESPONSAVEL_PRO')).toBe('RESPONSAVEL_PRO');
  });

  it('resolveSelectedPlanId preserva qualquer plano válido quando target é null', () => {
    expect(resolveSelectedPlanId(null, 'CT_FULL')).toBe('CT_FULL');
  });
});
