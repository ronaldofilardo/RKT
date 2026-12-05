'use client';

import { useCallback, useEffect, useState } from 'react';
import type { AuditDomain } from '@/core/audit/audit-catalog';
import { buildAuditParams, EMPTY_AUDIT_FILTERS, type AuditFilterState } from './audit-filter-bar';

export interface AuditEventItem {
  id: string;
  createdAt: string;
  chainSeq: number | null;
  hash: string | null;
  actorUserId: string | null;
  actorProfile: string | null;
  action: string;
  resourceType: string;
  resourceId: string | null;
  ctId: string | null;
  ipHash: string | null;
  meta: unknown;
}

/** Estado e paginação por cursor da aba 4.10 Trilha Unificada. */
export function useAuditEvents(onForbidden: () => void) {
  const [domain, setDomain] = useState<AuditDomain | ''>('');
  const [filters, setFilters] = useState<AuditFilterState>(EMPTY_AUDIT_FILTERS);
  const [items, setItems] = useState<AuditEventItem[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPage = useCallback(async (activeFilters: AuditFilterState, activeDomain: AuditDomain | '', cursor?: string) => {
    setLoading(true);
    setError(null);
    try {
      const qs = buildAuditParams({
        from: activeFilters.from,
        to: activeFilters.to,
        profile: activeFilters.profile,
        ctId: activeFilters.ctId,
        q: activeFilters.q,
        domain: activeDomain || undefined,
        cursor,
        initial: !cursor ? '1' : undefined,
      });
      const res = await fetch(`/api/admin/audit/events?${qs}`, { credentials: 'include' });
      if (res.status === 403) { onForbidden(); return; }
      if (!res.ok) throw new Error('Falha ao carregar trilha');
      const body = await res.json();
      const data = body.data ?? { items: [], nextCursor: null };
      setItems((prev) => (cursor ? [...prev, ...data.items] : data.items));
      setNextCursor(data.nextCursor ?? null);
    } catch {
      setError('Erro ao carregar trilha de auditoria.');
    } finally {
      setLoading(false);
    }
  }, [onForbidden]);

  useEffect(() => { void fetchPage(EMPTY_AUDIT_FILTERS, ''); }, [fetchPage]);

  const apply = () => void fetchPage(filters, domain);
  const clear = () => { setFilters(EMPTY_AUDIT_FILTERS); setDomain(''); void fetchPage(EMPTY_AUDIT_FILTERS, ''); };
  const selectDomain = (next: AuditDomain | '') => { setDomain(next); void fetchPage(filters, next); };
  const loadMore = () => { if (nextCursor) void fetchPage(filters, domain, nextCursor); };

  return { domain, selectDomain, filters, setFilters, items, nextCursor, loading, error, apply, clear, loadMore };
}
