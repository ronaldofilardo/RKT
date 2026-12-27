import { useState, useEffect, useCallback, useRef } from 'react';
import { extractErrorMessage } from '@/lib/error-parser';
import type { CoachItem, AthleteItem, PendingRequestItem, GestorTab } from './types';
import type { UnlinkRequestItem } from './unlink-requests-panel';
import type { ClubStatusFilter } from './status-filter-tabs';
import {
  INITIAL_LOADING_TABS, INITIAL_ERROR_TABS, readResponseError,
  type GestorLoadingTabs, type GestorErrorTabs, type GestorTabKey,
} from './use-gestor-paginated-fetch.logic';
import { useGestorPaginatedLists } from './use-gestor-paginated-lists';

export function useGestorDashboardData(tab: GestorTab) {
  const [coaches, setCoaches] = useState<CoachItem[]>([]);
  const [athletes, setAthletes] = useState<AthleteItem[]>([]);
  const [requests, setRequests] = useState<PendingRequestItem[]>([]);
  const [unlinkRequests, setUnlinkRequests] = useState<UnlinkRequestItem[]>([]);
  const [coachFilter, setCoachFilter] = useState<ClubStatusFilter>('ACTIVE');
  const [athleteFilter, setAthleteFilter] = useState<ClubStatusFilter>('ACTIVE');
  const [loading, setLoading] = useState(true);
  const [loadingTabs, setLoadingTabs] = useState<GestorLoadingTabs>(INITIAL_LOADING_TABS);
  const [tabErrors, setTabErrors] = useState<GestorErrorTabs>(INITIAL_ERROR_TABS);
  const loaded = useRef(new Set<string>());
  const inFlight = useRef(new Set<string>());

  const setTabLoading = useCallback((key: GestorTabKey, val: boolean) => {
    setLoadingTabs((prev) => (prev[key] === val ? prev : { ...prev, [key]: val }));
  }, []);

  const setTabError = useCallback((key: GestorTabKey, err: string | null) => {
    setTabErrors((prev) => (prev[key] === err ? prev : { ...prev, [key]: err }));
  }, []);

  const fetchSimple = useCallback(async <T,>(key: GestorTabKey, url: string, setter: (v: T[]) => void, force = false) => {
    if (!force && (loaded.current.has(key) || inFlight.current.has(key))) return;
    inFlight.current.add(key); setTabLoading(key, true); setTabError(key, null);
    try {
      const res = await fetch(url, { cache: 'no-store' });
      if (!res.ok) {
        setTabError(key, await readResponseError(res, 'Não foi possível carregar os dados. Tente novamente.'));
        return;
      }
      const body = await res.json();
      setter(body.items || []);
      loaded.current.add(key);
    } catch (err) {
      setTabError(key, extractErrorMessage(err, 'Não foi possível conectar ao servidor. Tente novamente.'));
    } finally { inFlight.current.delete(key); setTabLoading(key, false); }
  }, [setTabLoading, setTabError]);

  const fetchCoachesData = useCallback((f = false, nextFilter: ClubStatusFilter = coachFilter) =>
    fetchSimple('coaches', `/api/gestor/coaches?status=${nextFilter}`, setCoaches, f), [fetchSimple, coachFilter]);
  const fetchAthletesData = useCallback((f = false, nextFilter: ClubStatusFilter = athleteFilter) =>
    fetchSimple('athletes', `/api/gestor/athletes?status=${nextFilter}`, setAthletes, f), [fetchSimple, athleteFilter]);
  const fetchRequestsData = useCallback((f = false) =>
    fetchSimple('requests', '/api/gestor/requests', setRequests, f), [fetchSimple]);
  const fetchUnlinkRequestsData = useCallback((f = false) =>
    fetchSimple('unlinkRequests', '/api/gestor/unlink-requests', setUnlinkRequests, f), [fetchSimple]);

  const changeCoachFilter = useCallback((next: ClubStatusFilter) => {
    setCoachFilter(next);
    void fetchCoachesData(true, next);
  }, [fetchCoachesData]);

  const changeAthleteFilter = useCallback((next: ClubStatusFilter) => {
    setAthleteFilter(next);
    void fetchAthletesData(true, next);
  }, [fetchAthletesData]);

  const paginated = useGestorPaginatedLists({ loaded, inFlight, setTabLoading, setTabError });
  const { fetchMatchesData } = paginated;

  useEffect(() => {
    const loads = tab === 'coaches' ? [fetchCoachesData()]
      : (tab === 'athletes' || tab === 'solicitacoes') ? [fetchAthletesData(), fetchRequestsData(), fetchUnlinkRequestsData()]
      : tab === 'matches' ? [fetchMatchesData()] : [];
    Promise.all(loads).finally(() => setLoading(false));
  }, [tab, fetchCoachesData, fetchAthletesData, fetchMatchesData, fetchRequestsData, fetchUnlinkRequestsData]);

  return {
    coaches, athletes, requests, unlinkRequests, loading, loadingTabs, tabErrors, ...paginated,
    coachFilter, setCoachFilter: changeCoachFilter, athleteFilter, setAthleteFilter: changeAthleteFilter,
    fetchCoachesData, fetchAthletesData, fetchRequestsData, fetchUnlinkRequestsData,
  };
}
