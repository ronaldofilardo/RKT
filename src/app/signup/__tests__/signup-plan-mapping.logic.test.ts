import { BILLING_PLANS } from '@/core/billing/billing-plans';
import type { BillingCycle, PlanTier } from '@/types/billing';
import type { SignupRoleSelection } from '../use-signup-form';
import {
  buildPostSignupRedirect,
  buildSignupSubmitLabel,
  getRecommendedPlanId,
  parseCycleParam,
  resolveInitialPerfil,
  roleToBillingTarget,
} from '../signup-plan-mapping.logic';

const ATLETA_PRO = BILLING_PLANS.find((p) => p.id === 'ATLETA_PRO') ?? null;
const CT_PERFORMANCE = BILLING_PLANS.find((p) => p.id === 'CT_PERFORMANCE') ?? null;

describe('signup-plan-mapping.logic', () => {
  test.each<[string, SignupRoleSelection]>([
    ['', ''],
    ['perfil=treinador', 'TREINADOR'],
    ['perfil=TREINADOR', 'TREINADOR'],
    ['perfil=gestor', 'GESTOR'],
    ['perfil=ESPECTADOR', ''],
    ['plano=COACH_PRO', 'TREINADOR'],
    ['plano=family', 'RESPONSAVEL'],
    ['plano=INEXISTENTE', ''],
  ])('resolveInitialPerfil("%s") -> "%s"', (query, expected) => {
    expect(resolveInitialPerfil(new URLSearchParams(query))).toBe(expected);
  });

  test.each<[SignupRoleSelection, string | null, string | null]>([
    ['', null, null],
    ['ATLETA', 'ATLETA_INDEPENDENTE', 'ATLETA_PRO'],
    ['TREINADOR', 'TREINADOR_PARTICULAR', 'COACH_PRO'],
    ['RESPONSAVEL', 'RESPONSAVEL', 'FAMILY'],
    ['GESTOR', 'GESTOR_CT', 'CT_PERFORMANCE'],
  ])('mapeia perfil "%s" para target %s e plano %s', (role, target, recommended) => {
    expect(roleToBillingTarget(role)).toBe(target);
    expect(getRecommendedPlanId(role, BILLING_PLANS)).toBe(recommended);
  });

  test.each<[string | null, BillingCycle]>([
    ['YEARLY', 'YEARLY'],
    ['anual', 'YEARLY'],
    ['ANUAL', 'YEARLY'],
    ['MONTHLY', 'MONTHLY'],
    ['mensal', 'MONTHLY'],
    [null, 'MONTHLY'],
  ])('normaliza ciclo %s para %s', (raw, expected) => {
    expect(parseCycleParam(raw)).toBe(expected);
  });

  test.each<[SignupRoleSelection, PlanTier | null, BillingCycle, string]>([
    ['', null, 'MONTHLY', '/login'],
    ['ATLETA', null, 'MONTHLY', '/atleta'],
    ['TREINADOR', null, 'MONTHLY', '/treinador'],
    ['GESTOR', null, 'MONTHLY', '/clube/gestor'],
    ['RESPONSAVEL', 'FAMILY', 'YEARLY', '/login'],
    ['ATLETA', 'ATLETA_PRO', 'MONTHLY', '/atleta?plano=ATLETA_PRO&ciclo=MONTHLY'],
    ['TREINADOR', 'COACH_PRO', 'YEARLY', '/treinador?plano=COACH_PRO&ciclo=YEARLY'],
    ['GESTOR', 'CT_PERFORMANCE', 'YEARLY', '/clube/gestor?plano=CT_PERFORMANCE&ciclo=YEARLY'],
  ])('gera redirect para "%s"/%s/%s', (role, planId, cycle, expected) => {
    expect(buildPostSignupRedirect(role, planId, cycle)).toBe(expected);
  });

  test.each<[SignupRoleSelection, boolean, typeof ATLETA_PRO, string]>([
    ['', false, null, 'Criar conta'],
    ['ATLETA', true, null, 'Criando conta...'],
    ['ATLETA', true, ATLETA_PRO, 'Redirecionando para o pagamento...'],
    ['ATLETA', false, null, 'Criar conta'],
    ['ATLETA', false, ATLETA_PRO, 'Criar conta e assinar Atleta Pro'],
    ['GESTOR', false, null, 'Avançar: cadastrar clube'],
    ['GESTOR', false, CT_PERFORMANCE, 'Avançar: cadastrar clube e assinar'],
    ['RESPONSAVEL', false, null, 'Avançar: dados do menor'],
  ])('gera label para "%s"', (role, loading, plan, expected) => {
    expect(buildSignupSubmitLabel(role, loading, plan)).toBe(expected);
  });
});
