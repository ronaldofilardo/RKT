import { useState, useEffect, useMemo, useCallback } from 'react';
import { matchesClient } from '@/services/matchesClient';
import { filterMatches, type Match, type LocateFilterStatus } from './locate-matches.logic';

export function useLocateMatches() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<LocateFilterStatus>('ALL');
  const [filterTournament, setFilterTournament] = useState('');
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    matchesClient.listMatches(controller.signal)
      .then((data) => {
        const payload = data as { data?: { matches?: Match[] }; matches?: Match[] };
        setMatches(payload?.data?.matches ?? payload?.matches ?? []);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (controller.signal.aborted) return;
        setMatches([]);
        setError('Não foi possível carregar as partidas agora. Tente novamente.');
        setLoading(false);
      });
    return () => controller.abort();
  }, [reloadKey]);

  const retry = useCallback(() => setReloadKey((k) => k + 1), []);

  const tournaments = useMemo(() => {
    const unique = new Set<string>();
    for (const match of matches) {
      const name = match.tournamentName?.trim();
      if (name) unique.add(name);
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }, [matches]);

  const filteredMatches = filterMatches(matches, searchTerm, filterStatus, filterTournament);

  return {
    searchTerm, setSearchTerm,
    filterStatus, setFilterStatus,
    filterTournament, setFilterTournament,
    tournaments, filteredMatches, loading, error, retry,
  };
}
