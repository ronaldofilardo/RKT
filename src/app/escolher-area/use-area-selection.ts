'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import type { AreaOption, AreaCode } from '@/core/access/areas';
import { purgeOfflineCaches } from '@/lib/offline-storage-purge';
import { fetchAuthMe, isAuthMeUnauthorized, refreshAuthMe } from '@/lib/auth-me-client';

export function useAreaSelection() {
  const router = useRouter();
  const [areas, setAreas] = useState<AreaOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [switching, setSwitching] = useState<string | null>(null);

  const loadAreas = useCallback(async (forceRefresh = false, isCancelled?: () => boolean) => {
    setLoading(true);
    setError(null);
    try {
      const data = await (forceRefresh ? refreshAuthMe() : fetchAuthMe());
      if (isCancelled?.()) return;
      if (!data) {
        if (isAuthMeUnauthorized()) {
          router.replace('/login');
          return;
        }
        setError('Não foi possível carregar seus perfis. Tente novamente.');
        setLoading(false);
        return;
      }
      const available = (data.availableAreas ?? []) as unknown as AreaOption[];
      setAreas(available);
      if (available.length === 1) {
        router.replace(available[0].home as any);
        return;
      }
      if (available.length === 0) {
        setError('Nenhum perfil ativo encontrado para esta conta.');
      }
      setLoading(false);
    } catch {
      if (isCancelled?.()) return;
      setError('Não foi possível carregar seus perfis. Tente novamente.');
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    let cancelled = false;
    void loadAreas(false, () => cancelled);
    return () => { cancelled = true; };
  }, [loadAreas]);

  const selectArea = async (area: AreaCode, ctId?: string | null, home?: string) => {
    const key = `${area}:${ctId ?? 'default'}`;
    setSwitching(key);
    try {
      await purgeOfflineCaches();
      const res = await fetch('/api/auth/area', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ area, ctId }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        window.location.href = data.home || home || '/dashboard';
      }
    } finally {
      setSwitching(null);
    }
  };

  const retry = useCallback(() => {
    void loadAreas(true);
  }, [loadAreas]);

  return { areas, loading, error, switching, selectArea, retry };
}
