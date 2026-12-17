import type { PlanDefinition, BillingTarget, PlanTier } from '@/types/billing';

export interface UpsertPlanInput {
  tierCode: string;
  name: string;
  target: BillingTarget;
  monthlyPrice: number;
  yearlyPrice: number;
  quotaAthletes?: number | null;
  quotaCoaches?: number | null;
  quotaMatches?: number | null;
  extraAthletePrice?: number | null;
  extraCoachPrice?: number | null;
  tooltip?: string;
  features?: Array<{ title: string; included: boolean }>;
  poolMinGames?: number;
  poolMinAthletes?: number;
  isActive?: boolean;
}

export function mapDbPlanToDefinition(record: any): PlanDefinition {
  return {
    id: record.tierCode as PlanTier,
    name: record.name,
    target: record.target as BillingTarget,
    monthlyPrice: Number(record.monthlyPrice),
    yearlyPrice: Number(record.yearlyPrice),
    quotaAthletes: record.quotaAthletes ?? null,
    quotaCoaches: record.quotaCoaches ?? null,
    quotaMatches: record.quotaMatches ?? null,
    extraAthletePrice: record.extraAthletePrice ? Number(record.extraAthletePrice) : undefined,
    extraCoachPrice: record.extraCoachPrice ? Number(record.extraCoachPrice) : undefined,
    tooltip: record.tooltip || '',
    features: Array.isArray(record.features) ? record.features : [],
    poolMinGames: record.poolMinGames ?? 10,
    poolMinAthletes: record.poolMinAthletes ?? 10,
    isActive: record.isActive ?? true,
  };
}
