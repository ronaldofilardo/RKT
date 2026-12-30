import { SUPERSEDED_REVOKE_REASON, type ExemptionHistoryItemDto } from '@/core/billing/exemption-history.logic';

export type HistoryStatusFilter =
  | 'ALL'
  | 'ACTIVE'
  | 'ENDING_CYCLE'
  | 'EXPIRED_OR_EXHAUSTED'
  | 'REVOKED'
  | 'SUPERSEDED';

export interface ExemptionsHistoryQueryParams {
  q?: string;
  status: HistoryStatusFilter;
  layer: 'ALL' | 'ACCESS_GRANT' | 'FEE_DISCOUNT';
  reasonCode?: string;
  from?: string;
  to?: string;
  page: number;
  pageSize: number;
}

export function buildExemptionsHistoryWhere(params: ExemptionsHistoryQueryParams): Record<string, unknown> {
  const andClauses: Record<string, unknown>[] = [];
  if (params.layer !== 'ALL') andClauses.push({ layer: params.layer });
  if (params.reasonCode && params.reasonCode !== 'ALL') andClauses.push({ reasonCode: params.reasonCode });
  if (params.from || params.to) {
    const grantedAt: Record<string, Date> = {};
    if (params.from) grantedAt.gte = new Date(`${params.from}T00:00:00.000Z`);
    if (params.to) {
      const nextDay = new Date(`${params.to}T00:00:00.000Z`);
      nextDay.setUTCDate(nextDay.getUTCDate() + 1);
      grantedAt.lt = nextDay;
    }
    andClauses.push({ grantedAt });
  }
  const term = params.q?.trim();
  if (term) {
    andClauses.push({
      OR: [
        { user: { name: { contains: term, mode: 'insensitive' } } },
        { user: { email: { contains: term, mode: 'insensitive' } } },
        { ct: { name: { contains: term, mode: 'insensitive' } } },
        { notes: { contains: term, mode: 'insensitive' } },
      ],
    });
  }
  if (params.status === 'SUPERSEDED') {
    andClauses.push({ status: 'REVOKED', revokeReason: SUPERSEDED_REVOKE_REASON });
  } else if (params.status === 'REVOKED') {
    andClauses.push({ status: 'REVOKED', NOT: { revokeReason: SUPERSEDED_REVOKE_REASON } });
  } else if (params.status === 'ACTIVE' || params.status === 'ENDING_CYCLE') {
    andClauses.push({ status: 'ACTIVE' });
  } else if (params.status === 'EXPIRED_OR_EXHAUSTED') {
    andClauses.push({ status: { in: ['ACTIVE', 'EXHAUSTED'] } });
  }
  return andClauses.length > 0 ? { AND: andClauses } : {};
}

export function matchesEffectiveHistoryStatus(item: ExemptionHistoryItemDto, status: HistoryStatusFilter): boolean {
  if (status === 'ACTIVE') return item.effectiveStatus === 'ACTIVE';
  if (status === 'ENDING_CYCLE') return item.effectiveStatus === 'ENDING_CYCLE';
  if (status === 'EXPIRED_OR_EXHAUSTED') {
    return item.effectiveStatus === 'EXPIRED_PENDING' || item.effectiveStatus === 'EXHAUSTED';
  }
  return true;
}
