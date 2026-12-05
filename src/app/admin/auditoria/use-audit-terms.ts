'use client';

import { useCallback, useEffect, useState } from 'react';
import { buildAuditParams } from './audit-filter-bar';

export interface TermsVersionRow {
  id: string;
  kind: string;
  version: string;
  contentHash: string;
  effectiveAt: string;
  _count: { acceptances: number };
}

export interface TermsAcceptanceRow {
  id: string;
  userId: string;
  origin: string;
  contentHash: string;
  acceptedAt: string;
  termsVersion: { kind: string; version: string };
}

export interface PendingTermsUserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

/** Estado da aba 4.3 Termos e Aceites (catálogo, aceites registrados e pendentes). */
export function useAuditTerms(onForbidden: () => void) {
  const [mode, setMode] = useState<'acceptances' | 'pending'>('acceptances');
  const [kind, setKind] = useState('TERMOS');
  const [versions, setVersions] = useState<TermsVersionRow[]>([]);
  const [acceptances, setAcceptances] = useState<TermsAcceptanceRow[]>([]);
  const [pendingUsers, setPendingUsers] = useState<PendingTermsUserRow[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async (nextMode: 'acceptances' | 'pending', nextKind: string, cursor?: string) => {
    setLoading(true);
    setError(null);
    try {
      const path = nextMode === 'acceptances' ? '/api/admin/audit/terms' : '/api/admin/audit/terms/pending';
      const qs = buildAuditParams({ kind: nextKind || undefined, cursor });
      const res = await fetch(`${path}?${qs}`, { credentials: 'include' });
      if (res.status === 403) { onForbidden(); return; }
      if (!res.ok) throw new Error('Falha ao carregar termos');
      const data = (await res.json()).data ?? {};
      if (nextMode === 'acceptances') {
        if (data.versions) setVersions(data.versions);
        setAcceptances((prev) => (cursor ? [...prev, ...(data.items ?? [])] : (data.items ?? [])));
      } else {
        setPendingUsers((prev) => (cursor ? [...prev, ...(data.items ?? [])] : (data.items ?? [])));
      }
      setNextCursor(data.nextCursor ?? null);
    } catch {
      setError('Erro ao carregar dados de termos e aceites.');
    } finally {
      setLoading(false);
    }
  }, [onForbidden]);

  useEffect(() => { void loadData(mode, kind); }, [loadData, mode, kind]);

  const loadMore = () => { if (nextCursor) void loadData(mode, kind, nextCursor); };

  return { mode, setMode, kind, setKind, versions, acceptances, pendingUsers, nextCursor, loading, error, loadMore };
}
