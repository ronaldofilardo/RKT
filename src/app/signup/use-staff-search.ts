'use client';

import { useEffect, useState } from 'react';
import type { EntitySearchItem, EntitySearchType } from '@/app/api/entities/search/entities-search.logic';

const DEBOUNCE_MS = 300;
const MIN_QUERY = 2;

/** Busca com debounce e cancelamento no pool de CTs/treinadores particulares. */
export function useStaffSearch(kind: EntitySearchType, query: string, enabled = true) {
  const [items, setItems] = useState<EntitySearchItem[]>([]);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const trimmed = query.trim();
    if (!enabled || trimmed.length < MIN_QUERY) {
      setItems([]);
      setError(null);
      setSearching(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSearching(true);
      setError(null);
      try {
        const url = `/api/entities/search?q=${encodeURIComponent(trimmed)}&type=${kind}`;
        const res = await fetch(url, { signal: controller.signal, cache: 'no-store' });
        if (!res.ok) throw new Error('HTTP_ERROR');
        const data = await res.json();
        if (!controller.signal.aborted) {
          setItems(Array.isArray(data.data?.items) ? data.data.items : []);
        }
      } catch {
        if (!controller.signal.aborted) {
          setItems([]);
          setError('Não foi possível buscar agora.');
        }
      } finally {
        if (!controller.signal.aborted) setSearching(false);
      }
    }, DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [kind, query, enabled]);

  return { items, searching, error };
}
