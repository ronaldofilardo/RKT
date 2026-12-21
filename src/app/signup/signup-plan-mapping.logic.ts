import { BILLING_PLANS } from '@/core/billing/billing-plans';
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

const RECOMMENDED_PLAN_BY_ROLE: Record<SignupRole, PlanTier> = {
  ATLETA: 'ATLETA_PRO',
  TREINADOR: 'COACH_PRO',
  RESPONSAVEL: 'FAMILY',
  GESTOR: 'CT_PERFORMANCE',
};

const AREA_BY_ROLE: Partial<Record<SignupRole, string>> = {
  ATLETA: '/atleta',
  TREINADOR: '/treinador',
  GESTOR: '/gestor',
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
  const target = roleToBillingTarget(role);
  if (!role || !target) return null;
  const preferred = RECOMMENDED_PLAN_BY_ROLE[role];
  if (plans.some((p) => p.id === preferred && p.target === target)) return preferred;
  return plans.find((p) => p.target === target)?.id ?? null;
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
  if (!planId || !area) return '/login';
  return `/login?next=${encodeURIComponent(`${area}?plano=${planId}&ciclo=${cycle}`)}`;
}

export function buildSignupSubmitLabel(
  role: SignupRoleSelection,
  loading: boolean,
  selectedPlan: PlanDefinition | null,
): string {
  if (loading) return 'Criando conta...';
  if (role === 'GESTOR') return selectedPlan ? 'Avançar: cadastrar clube e assinar' : 'Avançar: cadastrar clube';
  if (role === 'RESPONSAVEL') return 'Avançar: dados do menor';
  if (selectedPlan) return `Criar conta e assinar ${selectedPlan.name}`;
  return 'Criar conta';
}
