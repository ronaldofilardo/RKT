import type {
  ExemptionCombineMode,
  ExemptionLayer,
  GrantedGuardianPlanTier,
} from './exemption-policy.types';

export type EffectiveExemptionStatus =
  | 'ACTIVE'
  | 'ENDING_CYCLE'
  | 'EXPIRED_PENDING'
  | 'EXHAUSTED'
  | 'REVOKED'
  | 'SUPERSEDED';

export interface ExemptionHistorySourceRecord {
  id: string;
  layer: string;
  status: string;
  timeEnabled: boolean;
  cycleDays: number;
  autoRenew: boolean;
  maxCycles: number | null;
  matchesEnabled: boolean;
  matchLimit: number | null;
  combineMode?: string | null;
  expiresAt: Date | string | null;
  grantedPlanTier?: string | null;
  matchesUsedAtClose?: number | null;
  discountPercent: number | null;
  discountFixedCents: number | null;
  durationCycles: number | null;
  reasonCode: string;
  notes: string | null;
  grantedAt: Date | string;
  revokedAt?: Date | string | null;
  revokeMode?: string | null;
  revokeReason?: string | null;
}

export interface ExemptionHistoryItemDto {
  id: string;
  targetType: 'CT' | 'USER';
  targetId: string;
  targetName: string;
  targetSubtitle: string | null;
  layer: ExemptionLayer;
  status: string;
  effectiveStatus: EffectiveExemptionStatus;
  summary: string;
  grantedPlanTier: GrantedGuardianPlanTier | null;
  combineMode: ExemptionCombineMode;
  matchesEnabled: boolean;
  matchLimit: number | null;
  matchesUsedAtClose: number | null;
  reasonCode: string;
  notes: string | null;
  grantedByName: string | null;
  grantedAt: string;
  revokedByName: string | null;
  revokedAt: string | null;
  revokeMode: string | null;
  revokeReason: string | null;
}
