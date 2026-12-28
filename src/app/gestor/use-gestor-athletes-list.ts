import { useState, useCallback, useRef, type MutableRefObject } from 'react';
import { extractErrorMessage } from '@/lib/error-parser';
import type { AthleteItem } from './types';
import type { ClubStatusFilter } from './status-filter-tabs';
import {
  fetchAthletesPage, type GestorTabKey,
} from './use-gestor-paginated-fetch.logic';

function mergeUniqueAthletes(prev: AthleteItem[], next: AthleteItem[]): AthleteItem[] {
  const seen = new Set(prev.map((item) => item.player.id));
  return [...prev, ...next.filter((item) => !seen.has(item.player.id))];
}

interface AthletesListDeps {
  loaded: MutableRefObject<Set<string>>;
  inFlight: MutableRefObject<Set<string>>;
  setTabLoading: (key: GestorTabKey, val: boolean) => void;
  setTabError: (key: GestorTabKey, err: string | null) => void;
}

export function useGestorAthletesList({ loaded, inFlight, setTabLoading, setTabError }: AthletesListDeps) {
  const [athletes, setAthletes] = useState<AthleteItem[]>([]);
  const [athleteFilter, setAthleteFilterState] = useState<ClubStatusFilter>('ACTIVE');
  const [athletesHasMore, setAthletesHasMore] = useState(false);
  const [loadingMoreAthletes, setLoadingMoreAthletes] = useState(false);
  const nextOffsetRef = useRef<number | null>(null);

  const fetchAthletesData = useCallback(async (force = false, nextFilter: ClubStatusFilter = athleteFilter) => {
    if (!force && (loaded.current.has('athletes') || inFlight.current.has('athletes'))) return;
    inFlight.current.add('athletes'); setTabLoading('athletes', true); setTabError('athletes', null);
    try {
      const page = await fetchAthletesPage(nextFilter, 0);
      if (page.ok) {
        setAthletes(page.items); setAthletesHasMore(page.hasMore);
        nextOffsetRef.current = page.nextOffset; loaded.current.add('athletes');
      } else { setTabError('athletes', page.error); }
    } catch (err) {
      setTabError('athletes', extractErrorMessage(err, 'Não foi possível carregar os atletas do clube.'));
    } finally { inFlight.current.delete('athletes'); setTabLoading('athletes', false); }
  }, [athleteFilter, loaded, inFlight, setTabLoading, setTabError]);

  const loadMoreAthletes = useCallback(async () => {
    const offset = nextOffsetRef.current;
    if (offset === null || loadingMoreAthletes) return;
    setLoadingMoreAthletes(true);
    try {
      const page = await fetchAthletesPage(athleteFilter, offset);
      if (page.ok) {
        setAthletes((prev) => mergeUniqueAthletes(prev, page.items));
        setAthletesHasMore(page.hasMore); nextOffsetRef.current = page.nextOffset;
      } else { setTabError('athletes', page.error); }
    } catch (err) {
      setTabError('athletes', extractErrorMessage(err, 'Não foi possível carregar mais atletas.'));
    } finally { setLoadingMoreAthletes(false); }
  }, [athleteFilter, loadingMoreAthletes, setTabError]);

  const setAthleteFilter = useCallback((next: ClubStatusFilter) => {
    setAthleteFilterState(next);
    nextOffsetRef.current = null;
    void fetchAthletesData(true, next);
  }, [fetchAthletesData]);

  return {
    athletes, athleteFilter, setAthleteFilter,
    athletesHasMore, loadingMoreAthletes,
    fetchAthletesData, loadMoreAthletes,
  };
}
