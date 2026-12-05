'use client';

import { useCallback, useEffect, useState } from 'react';
import { buildAuditParams, EMPTY_AUDIT_FILTERS, type AuditFilterState } from './audit-filter-bar';

export interface AccessEventItem {
  id: string;
  createdAt: string;
  userId: string | null;
  profile: string | null;
  ctId: string | null;
  event: string;
  reason: string | null;
  method: string | null;
  ipHash: string | null;
}

/** Estado e paginação por cursor da aba 4.2 Acessos e Sessões. */
export function useAuditAccess(onForbidden: () => void) {
  const [filters, setFilters] = useState<AuditFilterState>(EMPTY_AUDIT_FILTERS);
  const [eventType, setEventType] = useState('');
  const [items, setItems] = useState<AccessEventItem[]>([]);
  const [summary, setSummary] = useState<Record<string, number>>({});
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPage = useCallback(async (activeFilters: AuditFilterState, activeEvent: string, cursor?: string) => {
    setLoading(true);
    setError(null);
    try {
      const qs = buildAuditParams({
        from: activeFilters.from,
        to: activeFilters.to,
        profile: activeFilters.profile,
        ctId: activeFilters.ctId,
        userId: activeFilters.q,
        event: activeEvent || undefined,
        cursor,
        initial: !cursor ? '1' : undefined,
      });
      const res = await fetch(`/api/admin/audit/access?${qs}`, { credentials: 'include' });
      if (res.status === 403) { onForbidden(); return; }
      if (!res.ok) throw new Error('Falha ao carregar acessos');
      const body = await res.json();
      const data = body.data ?? { items: [], nextCursor: null, summary: null };
      setItems((prev) => (cursor ? [...prev, ...data.items] : data.items));
      if (data.summary) setSummary(data.summary);
      setNextCursor(data.nextCursor ?? null);
    } catch {
      setError('Erro ao carregar eventos de acesso.');
    } finally {
      setLoading(false);
    }
  }, [onForbidden]);

  useEffect(() => { void fetchPage(EMPTY_AUDIT_FILTERS, ''); }, [fetchPage]);

  const apply = () => void fetchPage(filters, eventType);
  const clear = () => { setFilters(EMPTY_AUDIT_FILTERS); setEventType(''); void fetchPage(EMPTY_AUDIT_FILTERS, ''); };
  const selectEvent = (next: string) => { setEventType(next); void fetchPage(filters, next); };
  const loadMore = () => { if (nextCursor) void fetchPage(filters, eventType, nextCursor); };

  return { filters, setFilters, eventType, selectEvent, items, summary, nextCursor, loading, error, apply, clear, loadMore };
}
