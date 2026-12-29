import { useCallback, useEffect, useState } from 'react';
import type { Athlete } from '../types';
import { isAvulsoAthlete } from '@/core/athlete/athlete-kind';

type PoolRow = Athlete & { identityStatus?: string | null; userId?: string | null };

function mergeCreatorAndPool(creatorRows: PoolRow[], poolRows: Athlete[]): Athlete[] {
  const seen = new Set<string>();
  const taggedCreator: Athlete[] = [];
  for (const row of creatorRows) {
    seen.add(row.id);
    const avulso = isAvulsoAthlete(row);
    taggedCreator.push({ ...row, isAvulso: avulso, isCreatorAvulso: avulso, isSelfPlayer: !avulso });
  }
  const uniquePool = poolRows.filter((p) => !seen.has(p.id));
  return [...taggedCreator, ...uniquePool];
}

export function usePoolAthletes() {
  const [poolOnly, setPoolOnly] = useState<Athlete[]>([]);
  const [creatorRows, setCreatorRows] = useState<PoolRow[]>([]);
  const [poolSearch, setPoolSearch] = useState('');
  const [poolLoading, setPoolLoading] = useState(false);

  useEffect(() => {
    if (typeof fetch !== 'function') return;
    let cancelled = false;
    const trimmed = poolSearch.trim();
    const timer = setTimeout(() => {
      setPoolLoading(true);
      const poolParams = new URLSearchParams({ myClub: 'false', excludeMyClub: 'true', limit: '100' });
      const avulsoParams = new URLSearchParams({ scope: 'avulsos', includeSelf: 'true', limit: '100' });
      if (trimmed) {
        poolParams.set('q', trimmed);
        avulsoParams.set('q', trimmed);
      }
      Promise.all([
        fetch(`/api/players/pool?${poolParams.toString()}`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetch(`/api/players?${avulsoParams.toString()}`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      ])
        .then(([poolJson, avulsoJson]) => {
          if (cancelled) return;
          const poolList = (poolJson as { data?: { players?: Athlete[] } } | null)?.data?.players;
          const creatorList = (avulsoJson as { data?: { players?: PoolRow[] } } | null)?.data?.players;
          setPoolOnly(Array.isArray(poolList) ? poolList : []);
          setCreatorRows(Array.isArray(creatorList) ? creatorList : []);
        })
        .finally(() => { if (!cancelled) setPoolLoading(false); });
    }, trimmed ? 250 : 0);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [poolSearch]);

  const addCreatorAvulso = useCallback((athlete: Athlete) => {
    setCreatorRows((prev) => (prev.some((a) => a.id === athlete.id) ? prev : [...prev, athlete]));
  }, []);

  const poolAthletes = mergeCreatorAndPool(creatorRows, poolOnly);
  return { poolAthletes, poolSearch, setPoolSearch, poolLoading, addCreatorAvulso };
}
