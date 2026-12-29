import type {
  AccessGrantEvaluation,
  AccessGrantExemptionRecord,
  ExemptionTargetType,
  FeeDiscountExemptionRecord,
} from '@/core/billing/exemption-policy.types';
import type { GrantExemptionInput, RevokeExemptionInput } from '@/schemas/billing-exemption';

export interface TargetExemptionsResponse {
  accessGrant: AccessGrantExemptionRecord | null;
  accessEvaluation: AccessGrantEvaluation | null;
  feeDiscount: FeeDiscountExemptionRecord | null;
  trialBlockedByExemption: boolean;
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
