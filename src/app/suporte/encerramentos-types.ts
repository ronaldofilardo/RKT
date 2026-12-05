import type {
  ClosureEntityKind,
  ClosureOrigin,
  ImpactedUserEffect,
} from '@/domain/account-closure-audit-rules';

export interface ClosureImpactedUser {
  userId: string;
  name: string;
  email: string;
  cpf: string | null;
  roleLabel: string;
  effect: ImpactedUserEffect;
}

export interface ClosureAuditItem {
  id: string;
  entityKind: ClosureEntityKind;
  entityName: string;
  entityIdentifier: string | null;
  origin: ClosureOrigin;
  reason: string | null;
  eventDate: string;
  impactedUsers: ClosureImpactedUser[];
}

export interface ClosureAuditResponse {
  items: ClosureAuditItem[];
  summary: {
    totalEntities: number;
    requestedCount: number;
    nonPaymentClosedCount: number;
    pastDueCount: number;
    totalImpactedUsers: number;
  };
}
