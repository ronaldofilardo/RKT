export interface RawFinancialSubscription {
  id?: string | null;
  planTier: string;
  cycle: 'MONTHLY' | 'YEARLY' | null;
  status: string;
  currentPeriodEnd?: Date | null;
  createdAt?: Date | null;
  reajusteNotifiedAt?: Date | null;
  invoices?: Array<{ billingType: string | null; dueDate?: Date | null }>;
}

export interface RawFinancialUserData {
  id: string;
  name: string;
  email: string;
  cpf: string | null;
  role: string;
  profiles?: string[];
  createdAt: Date;
  matchesCount: number;
  clubName: string | null;
  isLinkedToPayingEntity: boolean;
  subscription: RawFinancialSubscription | null;
  isActive?: boolean;
  isBillingExempt?: boolean;
  isLinkedToClubPlan?: boolean;
  isBasicGuardian?: boolean;
  isClubOnlyMember?: boolean;
  exemptionTargetType?: 'CT' | 'USER' | null;
  exemptionTargetId?: string | null;
  exemptionSummary?: string | null;
  exemptionGrantedPlanTier?: 'RESPONSAVEL_PRO' | 'FAMILY' | null;
  feeDiscountSummary?: string | null;
  isExemptionExpired?: boolean;
  activeArea?: string | null;
  activeContextId?: string | null;
  billingAccountCreatedAt?: Date;
}

export interface CtSummary {
  id: string;
  name: string;
  status: string;
  closureStatus: string;
  billingExempt: boolean;
  createdAt?: Date;
  subscriptions: RawFinancialSubscription[];
}

export interface MembershipRow {
  kind: string;
  preset?: string | null;
  status: string;
  ctId: string | null;
  ct: CtSummary | null;
}

export interface FinancialUserQueryRow {
  id: string;
  name: string;
  email: string;
  cpf: string | null;
  role: string;
  canOperate?: boolean;
  isActive: boolean;
  billingExempt: boolean;
  createdAt: Date;
  memberships: MembershipRow[];
  coachAthleteLinks: Array<{ id: string; status: string }>;
  athleteProfile: {
    id: string;
    coachAthleteLinks: Array<{ id: string }>;
    playerCts: Array<{
      status: string;
      ct: Omit<CtSummary, 'createdAt'>;
    }>;
  } | null;
  guardianLinks: Array<{ id: string }>;
  spectatingMatches: Array<{ id: string }>;
  subscriptions: RawFinancialSubscription[];
}
