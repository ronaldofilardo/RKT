"use client";

import { useState, useEffect, useCallback } from 'react';
import type { SuporteData, ExternosData, PendingPasswordResetItem } from './types';
import { fetchClubs, fetchMemberships, fetchUsers } from './data-logic';
import SuportePageContent from './suporte-page-content';

async function apiFetchExternos(): Promise<ExternosData | null> {
  const res = await fetch('/api/suporte/externos');
  if (!res.ok) throw new Error('Falha ao carregar usuários externos');
  return res.json();
}

async function apiFetchPasswordResets(): Promise<PendingPasswordResetItem[]> {
  const res = await fetch('/api/support/password-resets');
  if (!res.ok) throw new Error('Falha ao carregar redefinições de senha');
  const data = await res.json();
  return data.items || [];
}

async function loadSuporteData(): Promise<SuporteData> {
  const [clubs, users, memberships, externos, passwordResets] = await Promise.all([
    fetchClubs(),
    fetchUsers(),
    fetchMemberships(),
    apiFetchExternos(),
    apiFetchPasswordResets(),
  ]);
  return { clubs, users, memberships, externos, passwordResets };
}

export default function SuportePage() {
  const [data, setData] = useState<SuporteData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setError(null);
    try {
      const result = await loadSuporteData();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar dados');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <SuportePageContent
      data={data}
      loading={loading}
      error={error}
      setError={setError}
      onRetry={loadData}
    />
  );
}
