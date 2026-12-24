"use client";

import { useState, useEffect, useCallback } from 'react';
import type { SuporteData } from './types';
import { loadSuporteData } from './suporte-page.api';
import SuportePageContent from './suporte-page-content';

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
