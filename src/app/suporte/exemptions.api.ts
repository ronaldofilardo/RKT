import type {
  AccessGrantEvaluation,
  AccessGrantExemptionRecord,
  ExemptionTargetType,
  FeeDiscountExemptionRecord,
} from '@/core/billing/exemption-policy.types';
import type { ExemptionHistoryItemDto } from '@/core/billing/exemption-history.logic';
import type { GrantExemptionInput, RevokeExemptionInput } from '@/schemas/billing-exemption';

export interface ExemptionTargetProfile {
  isGuardian: boolean;
  isBasicGuardian: boolean;
  hasActiveSubscription: boolean;
}

export interface TargetExemptionsResponse {
  accessGrant: AccessGrantExemptionRecord | null;
  accessEvaluation: AccessGrantEvaluation | null;
  feeDiscount: FeeDiscountExemptionRecord | null;
  trialBlockedByExemption: boolean;
  targetProfile?: ExemptionTargetProfile;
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

export async function fetchTargetExemptions(
  targetType: ExemptionTargetType,
  targetId: string,
): Promise<TargetExemptionsResponse> {
  const qs = new URLSearchParams({ targetType, targetId });
  const res = await fetch(`/api/suporte/exemptions?${qs.toString()}`, { cache: 'no-store' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Falha ao carregar isenções');
  return data;
}

export async function grantExemptionApi(input: GrantExemptionInput): Promise<void> {
  const res = await fetch('/api/suporte/exemptions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Falha ao conceder isenção');
}

export async function revokeExemptionApi(exemptionId: string, input: RevokeExemptionInput): Promise<void> {
  const res = await fetch(`/api/suporte/exemptions/${exemptionId}/revoke`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Falha ao encerrar isenção');
}

export async function fetchExemptionsHistory(
  filters: ExemptionsHistoryFiltersInput,
): Promise<ExemptionsHistoryApiResponse> {
  const qs = new URLSearchParams();
  if (filters.q?.trim()) qs.set('q', filters.q.trim());
  if (filters.status && filters.status !== 'ALL') qs.set('status', filters.status);
  if (filters.layer && filters.layer !== 'ALL') qs.set('layer', filters.layer);
  if (filters.reasonCode && filters.reasonCode !== 'ALL') qs.set('reasonCode', filters.reasonCode);
  if (filters.from) qs.set('from', filters.from);
  if (filters.to) qs.set('to', filters.to);
  if (filters.page) qs.set('page', String(filters.page));
  if (filters.pageSize) qs.set('pageSize', String(filters.pageSize));
  const res = await fetch(`/api/suporte/exemptions/history?${qs.toString()}`, { cache: 'no-store' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Falha ao carregar histórico de isenções');
  return data;
}
