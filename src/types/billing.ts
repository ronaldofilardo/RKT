export type BillingStatus = 'FREE_TRIAL' | 'LAST_FREE' | 'EXPIRED' | 'ACTIVE' | 'PAST_DUE' | 'INACTIVE' | 'EXEMPT';

export type BillingTarget = 'ATLETA_INDEPENDENTE' | 'TREINADOR_PARTICULAR' | 'GESTOR_CT' | 'RESPONSAVEL';

export type PlanTier =
  | 'ATLETA_PRO'
  | 'COACH_START'
  | 'COACH_PRO'
  | 'CT_PERFORMANCE'
  | 'CT_FULL'
  | 'CT_ENTERPRISE'
  | 'RESPONSAVEL_PRO'
  | 'FAMILY'
  | (string & {});

export type BillingCycle = 'MONTHLY' | 'YEARLY';

export interface PlanFeature {
  title: string;
  included: boolean;
}

export interface PlanDefinition {
  id: PlanTier;
  name: string;
  target: BillingTarget;
  monthlyPrice: number;
  yearlyPrice: number;
  quotaAthletes: number | null;
  quotaCoaches: number | null;
  quotaMatches: number | null;
  tooltip: string;
  features: PlanFeature[];
  extraAthletePrice?: number;
  extraCoachPrice?: number;
  poolMinGames?: number;
  poolMinAthletes?: number;
  isActive?: boolean;
}

export interface ActiveFeeDiscountInfo {
  discountPercent: number | null;
  discountFixedCents: number | null;
  durationCycles: number | null;
}

export interface BillingAccountState {
  status: BillingStatus;
  target: BillingTarget | null;
  planId: PlanTier | null;
  matchesUsed: number;
  matchesLimit: number | null;
  daysRemaining: number | null;
  daysLimit: number | null;
  canCreateMatch: boolean;
  canAddAthletes: boolean;
  daysOverdue?: number | null;
  lateFeeRate?: number | null;
  linkedEntityNotice?: 'CLUB_CLOSED' | 'CLUB_SUSPENDED' | 'CLUB_EXPIRED' | 'COACH_ACTIVE' | 'COACH_CANCELED' | 'COACH_EXPIRED' | null;
  linkedEntityName?: string | null;
  trialStage?: 'NONE' | 'READ_ONLY_D0_D30' | 'GRACE_COLD_D30_D60' | 'ELIGIBLE_ANONYMIZATION';
  daysSinceTrialEnd?: number | null;
  trialNoticeMilestone?: 'D+0' | 'D+15' | 'D+23' | 'D+29' | null;
  trialReadOnlyEndsAt?: string | null;
  trialRetentionEndsAt?: string | null;
  activeFeeDiscount?: ActiveFeeDiscountInfo | null;
  exemptionKind?: 'ACTIVE_LIMITED' | 'ACTIVE_RENEWING' | 'CYCLE_QUOTA_REACHED' | 'EXEMPT_ENDED' | null;
  message: string;
}
