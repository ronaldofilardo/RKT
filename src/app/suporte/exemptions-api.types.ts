import type {
  AccessGrantEvaluation,
  AccessGrantExemptionRecord,
  FeeDiscountExemptionRecord,
} from '@/core/billing/exemption-policy.types';
import type { ExemptionHistoryItemDto } from '@/core/billing/exemption-history.logic';

export interface ExemptionTargetProfile {
  isGuardian: boolean;
  isBasicGuardian: boolean;
  hasActiveSubscription: boolean;
}

export interface ExemptionDependentItem {
  playerId: string;
  userId: string | null;
  name: string;
  email: string | null;
  kind: 'MINOR' | 'FAMILY_ADULT';
  hasActiveClub: boolean;
  coveredByFamily: boolean;
}

export interface ExemptionHolderItem {
  userId: string;
  name: string;
  email: string;
  isExempt: boolean;
  hasActiveFamilyPlan: boolean;
  planLabel: string;
}

export interface ExemptionFamilyLinks {
  dependents: ExemptionDependentItem[];
  holder: ExemptionHolderItem | null;
}

export interface TargetExemptionsResponse {
  accessGrant: AccessGrantExemptionRecord | null;
  accessEvaluation: AccessGrantEvaluation | null;
  feeDiscount: FeeDiscountExemptionRecord | null;
  trialBlockedByExemption: boolean;
  targetProfile?: ExemptionTargetProfile;
  familyLinks?: ExemptionFamilyLinks | null;
  history?: ExemptionHistoryItemDto[];
}

export interface ExemptionsHistoryFiltersInput {
  q?: string;
  status?: string;
  layer?: string;
  reasonCode?: string;
  from?: string;
  to?: string;
  page?: number;
  pageSize?: number;
}

export interface ExemptionsHistoryApiResponse {
  items: ExemptionHistoryItemDto[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
