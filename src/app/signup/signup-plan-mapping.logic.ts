import { BILLING_PLANS } from '@/core/billing/billing-plans';
import { getRecommendedPlanIdForTarget } from '@/core/billing/plan-recommendation.logic';
import type { BillingCycle, BillingTarget, PlanDefinition, PlanTier } from '@/types/billing';
import type { SignupRole, SignupRoleSelection } from './use-signup-form';

const ROLE_TARGET_MAP: Record<SignupRole, BillingTarget> = {
  ATLETA: 'ATLETA_INDEPENDENTE',
  TREINADOR: 'TREINADOR_PARTICULAR',
  RESPONSAVEL: 'RESPONSAVEL',
  GESTOR: 'GESTOR_CT',
};

const TARGET_ROLE_MAP: Record<BillingTarget, SignupRole> = {
  ATLETA_INDEPENDENTE: 'ATLETA',
  TREINADOR_PARTICULAR: 'TREINADOR',
  RESPONSAVEL: 'RESPONSAVEL',
  GESTOR_CT: 'GESTOR',
};

const AREA_BY_ROLE: Partial<Record<SignupRole, string>> = {
  ATLETA: '/atleta',
  TREINADOR: '/treinador',
  GESTOR: '/clube/gestor',
};

const VALID_ROLES = new Set<string>(['ATLETA', 'TREINADOR', 'GESTOR', 'RESPONSAVEL']);

export function resolveInitialPerfil(searchParams: Pick<URLSearchParams, 'get'>): SignupRoleSelection {
  const rawPerfil = searchParams.get('perfil')?.trim().toUpperCase();
  if (rawPerfil && VALID_ROLES.has(rawPerfil)) return rawPerfil as SignupRole;
  const rawPlano = searchParams.get('plano')?.trim().toUpperCase();
  const matched = rawPlano ? BILLING_PLANS.find((p) => p.id.toUpperCase() === rawPlano) : undefined;
  return matched ? TARGET_ROLE_MAP[matched.target] : '';
}

export function roleToBillingTarget(role: SignupRoleSelection): BillingTarget | null {
  return role ? ROLE_TARGET_MAP[role] : null;
}

export function getRecommendedPlanId(role: SignupRoleSelection, plans: PlanDefinition[]): PlanTier | null {
  return getRecommendedPlanIdForTarget(roleToBillingTarget(role), plans);
}

export function parseCycleParam(raw: string | null): BillingCycle {
  const upper = raw?.toUpperCase();
  return upper === 'YEARLY' || upper === 'ANUAL' ? 'YEARLY' : 'MONTHLY';
}

export function parseInitialPlanParam(
  raw: string | null,
  role: SignupRoleSelection,
  plans: PlanDefinition[],
): PlanTier | null {
  const target = roleToBillingTarget(role);
  if (!raw || !target) return null;
  const upper = raw.trim().toUpperCase();
  const found = plans.find((p) => p.id.toUpperCase() === upper && p.target === target);
  return found ? found.id : null;
}

export function buildPostSignupRedirect(
  role: SignupRoleSelection,
  planId: PlanTier | null,
  cycle: BillingCycle,
): string {
  const area = role ? AREA_BY_ROLE[role] : undefined;
  if (!area) return '/login';
  if (!planId) return area;
  return `${area}?plano=${planId}&ciclo=${cycle}`;
}

export function buildSignupSubmitLabel(
  role: SignupRoleSelection,
  loading: boolean,
  selectedPlan: PlanDefinition | null,
): string {
  if (loading) return selectedPlan ? 'Redirecionando para o pagamento...' : 'Criando conta...';
  if (role === 'GESTOR') return selectedPlan ? 'Avançar: cadastrar clube e assinar' : 'Avançar: cadastrar clube';
  if (role === 'RESPONSAVEL') return 'Avançar: dados do menor';
  if (selectedPlan) return `Criar conta e assinar ${selectedPlan.name}`;
  return 'Criar conta';
}
