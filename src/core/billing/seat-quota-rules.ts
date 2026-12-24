import type { PlanDefinition } from '@/types/billing';

export type SeatKind = 'ATHLETE' | 'COACH';

export interface SeatQuotaWarning {
  exceeded: boolean;
  seatKind: SeatKind;
  currentCount: number;
  limit: number;
  extraCount: number;
  extraUnitPrice: number | null;
  suggestedUpgradePlanId: string | null;
  suggestedUpgradePlanName: string | null;
  contactSupport: boolean;
  message: string;
}

/**
 * Avalia cota em modo *soft cap* (Decisão F2b): nunca bloqueia o cadastro,
 * mas gera aviso explícito com opção de upgrade ou orientação para contato com suporte.
 */
export function evaluateSeatQuotaSoftCap(input: {
  currentPlan: PlanDefinition;
  allPlans: readonly PlanDefinition[];
  seatKind: SeatKind;
  currentCount: number;
}): SeatQuotaWarning | null {
  const limit = input.seatKind === 'ATHLETE' ? input.currentPlan.quotaAthletes : input.currentPlan.quotaCoaches;
  if (limit === null || limit === undefined || input.currentCount <= limit) return null;

  const extraCount = input.currentCount - limit;
  const extraUnitPrice = (input.seatKind === 'ATHLETE'
    ? input.currentPlan.extraAthletePrice
    : input.currentPlan.extraCoachPrice) ?? null;

  const higherPlans = input.allPlans
    .filter((p) => p.target === input.currentPlan.target && p.isActive !== false && p.monthlyPrice > input.currentPlan.monthlyPrice)
    .sort((a, b) => a.monthlyPrice - b.monthlyPrice);
  const nextPlan = higherPlans.find((p) => {
    const nextLimit = input.seatKind === 'ATHLETE' ? p.quotaAthletes : p.quotaCoaches;
    return nextLimit === null || nextLimit >= input.currentCount;
  }) ?? higherPlans[0] ?? null;

  const label = input.seatKind === 'ATHLETE' ? 'atletas' : 'treinadores';
  const contactSupport = !nextPlan;
  const message = contactSupport
    ? `Você ultrapassou o limite de ${limit} ${label} do plano máximo (${input.currentPlan.name}). Entre em contato com o suporte para ampliar sua capacidade.`
    : `Você ultrapassou o limite de ${limit} ${label} do plano ${input.currentPlan.name}. Considere fazer upgrade para o plano ${nextPlan.name}.`;

  return {
    exceeded: true,
    seatKind: input.seatKind,
    currentCount: input.currentCount,
    limit,
    extraCount,
    extraUnitPrice,
    suggestedUpgradePlanId: nextPlan?.id ?? null,
    suggestedUpgradePlanName: nextPlan?.name ?? null,
    contactSupport,
    message,
  };
}
