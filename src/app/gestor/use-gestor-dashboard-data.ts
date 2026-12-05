import { useState, useEffect, useCallback, useRef } from 'react';
import type { CoachItem, AthleteItem, PendingRequestItem, GestorTab } from './types';
import {
  INITIAL_LOADING_TABS, type GestorLoadingTabs, type GestorTabKey,
} from './use-gestor-paginated-fetch.logic';
import { useGestorPaginatedLists } from './use-gestor-paginated-lists';

export function useGestorDashboardData(tab: GestorTab) {
  const [coaches, setCoaches] = useState<CoachItem[]>([]);
  const [athletes, setAthletes] = useState<AthleteItem[]>([]);
  const [requests, setRequests] = useState<PendingRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingTabs, setLoadingTabs] = useState<GestorLoadingTabs>(INITIAL_LOADING_TABS);
  const loaded = useRef(new Set<string>());
  const inFlight = useRef(new Set<string>());

  const setTabLoading = useCallback((key: GestorTabKey, val: boolean) => {
    setLoadingTabs((prev) => (prev[key] === val ? prev : { ...prev, [key]: val }));
  }, []);

  const fetchSimple = useCallback(async <T,>(key: GestorTabKey, url: string, setter: (v: T[]) => void, force = false) => {
    if (!force && (loaded.current.has(key) || inFlight.current.has(key))) return;
    inFlight.current.add(key); setTabLoading(key, true);
    try {
      const res = await fetch(url, { cache: 'no-store' });
      if (res.ok) { const d = await res.json(); setter(d.items || []); loaded.current.add(key); }
    } catch {} finally { inFlight.current.delete(key); setTabLoading(key, false); }
  }, [setTabLoading]);

  const fetchCoachesData = useCallback((f = false) => fetchSimple('coaches', '/api/gestor/coaches', setCoaches, f), [fetchSimple]);
  const fetchAthletesData = useCallback((f = false) => fetchSimple('athletes', '/api/gestor/athletes', setAthletes, f), [fetchSimple]);
  const fetchRequestsData = useCallback((f = false) => fetchSimple('requests', '/api/gestor/requests', setRequests, f), [fetchSimple]);

  const paginated = useGestorPaginatedLists({ loaded, inFlight, setTabLoading });
  const { fetchMatchesData } = paginated;

  useEffect(() => {
    const loads = tab === 'coaches' ? [fetchCoachesData()]
      : (tab === 'athletes' || tab === 'solicitacoes') ? [fetchAthletesData(), fetchRequestsData()]
      : tab === 'matches' ? [fetchMatchesData()] : [];
    Promise.all(loads).finally(() => setLoading(false));
  }, [tab, fetchCoachesData, fetchAthletesData, fetchMatchesData, fetchRequestsData]);

  return {
    coaches, athletes, requests, loading, loadingTabs, ...paginated,
    fetchCoachesData, fetchAthletesData, fetchRequestsData,
  };
}
