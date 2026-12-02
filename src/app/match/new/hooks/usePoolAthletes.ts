import { useEffect, useState } from 'react';
import type { Athlete } from '../types';

export function usePoolAthletes() {
  const [poolAthletes, setPoolAthletes] = useState<Athlete[]>([]);
  const [poolSearch, setPoolSearch] = useState('');
  const [poolLoading, setPoolLoading] = useState(false);

  useEffect(() => {
    if (typeof fetch !== 'function') return;
    let cancelled = false;
    const trimmed = poolSearch.trim();
    const timer = setTimeout(() => {
      setPoolLoading(true);
      const params = new URLSearchParams({ myClub: 'false', excludeMyClub: 'true', limit: '100' });
      if (trimmed) params.set('q', trimmed);
      fetch(`/api/players/pool?${params.toString()}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((json: { data?: { players?: Athlete[] } } | null) => {
          if (cancelled) return;
          const players = json?.data?.players;
          setPoolAthletes(Array.isArray(players) ? players : []);
        })
        .catch(() => undefined)
        .finally(() => { if (!cancelled) setPoolLoading(false); });
    }, trimmed ? 250 : 0);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [poolSearch]);

  return { poolAthletes, poolSearch, setPoolSearch, poolLoading };
}
