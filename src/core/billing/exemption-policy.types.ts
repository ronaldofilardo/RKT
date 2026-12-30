export type ExemptionTargetType = 'CT' | 'USER';
export type ExemptionLayer = 'ACCESS_GRANT' | 'FEE_DISCOUNT';
export type ExemptionStatus = 'ACTIVE' | 'EXHAUSTED' | 'REVOKED';
export type ExemptionRevokeMode = 'IMMEDIATE' | 'END_OF_CYCLE';
export type BillingExemptionKind = 'ACTIVE_LIMITED' | 'ACTIVE_RENEWING' | 'CYCLE_QUOTA_REACHED' | 'EXEMPT_ENDED';

export type ExemptionReasonCode =
  | 'COMMERCIAL_PARTNERSHIP'
  | 'COURTESY'
  | 'TOURNAMENT_EVENT'
  | 'INCIDENT_COMPENSATION'
  | 'BETA_PROGRAM'
  | 'LEGACY_MIGRATION'
  | 'OTHER';

export const EXEMPTION_REASON_LABELS: Record<ExemptionReasonCode, string> = {
  COMMERCIAL_PARTNERSHIP: 'Parceria comercial',
  COURTESY: 'Cortesia comercial',
  TOURNAMENT_EVENT: 'Evento / Torneio',
  INCIDENT_COMPENSATION: 'Compensação de incidente',
  BETA_PROGRAM: 'Programa Beta',
  LEGACY_MIGRATION: 'Migração de isenção anterior',
  OTHER: 'Outro motivo',
};

export interface AccessGrantExemptionRecord {
  id: string;
  status: string;
  timeEnabled: boolean;
  cycleDays: number;
  autoRenew: boolean;
  maxCycles: number | null;
  matchesEnabled: boolean;
  matchLimit: number | null;
  expiresAt: Date | string | null;
  grantedAt: Date | string;
  revokedAt?: Date | string | null;
  revokeMode?: string | null;
}

export interface FeeDiscountExemptionRecord {
  id: string;
  status: string;
  discountPercent: number | null;
  discountFixedCents: number | null;
  durationCycles: number | null;
  grantedAt: Date | string;
}

export interface AccessGrantEvaluation {
  active: boolean;
  exhausted: boolean;
  cycleQuotaReached?: boolean;
  exemptionKind?: BillingExemptionKind | null;
  cycleNumber: number;
  cycleStartAt: Date;
  cycleEndAt: Date | null;
  matchesLimit: number | null;
  matchesUsed: number;
  daysRemaining: number | null;
  isLastFree: boolean;
  message: string;
}
