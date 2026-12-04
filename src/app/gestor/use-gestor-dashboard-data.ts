import { useState, useEffect, useCallback, useRef } from 'react';
import type { CoachItem, AthleteItem, ClubMatchItem, PendingRequestItem } from './types';
import type { AffiliateAthleteItem } from './affiliates.types';
import type { GestorTab } from './types';

export function useGestorDashboardData(tab: GestorTab) {
  const [coaches, setCoaches] = useState<CoachItem[]>([]);
  const [athletes, setAthletes] = useState<AthleteItem[]>([]);
  const [matches, setMatches] = useState<ClubMatchItem[]>([]);
  const [externalMatches, setExternalMatches] = useState<ClubMatchItem[]>([]);
  const [affiliates, setAffiliates] = useState<AffiliateAthleteItem[]>([]);
  const [requests, setRequests] = useState<PendingRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const loaded = useRef(new Set<string>());
  const inFlight = useRef(new Set<string>());

  const fetchCoachesData = useCallback(async (force = false) => {
    if (!force && (loaded.current.has('coaches') || inFlight.current.has('coaches'))) return;
    inFlight.current.add('coaches');
    try {
      const res = await fetch('/api/gestor/coaches', { cache: 'no-store' });
      if (res.ok) { const d = await res.json(); setCoaches(d.items || []); loaded.current.add('coaches'); }
    } catch {}
    finally { inFlight.current.delete('coaches'); }
  }, []);

  const fetchAthletesData = useCallback(async (force = false) => {
    if (!force && (loaded.current.has('athletes') || inFlight.current.has('athletes'))) return;
    inFlight.current.add('athletes');
    try {
      const res = await fetch('/api/gestor/athletes', { cache: 'no-store' });
      if (res.ok) { const d = await res.json(); setAthletes(d.items || []); loaded.current.add('athletes'); }
    } catch {}
    finally { inFlight.current.delete('athletes'); }
  }, []);

  const fetchMatchesData = useCallback(async (force = false) => {
    if (!force && (loaded.current.has('matches') || inFlight.current.has('matches'))) return;
    inFlight.current.add('matches');
    try {
      const res = await fetch('/api/gestor/matches', { cache: 'no-store' });
      if (res.ok) {
        const d = await res.json();
        setMatches(d.items || []);
        setExternalMatches(d.externalItems || []);
        loaded.current.add('matches');
      }
    } catch {}
    finally { inFlight.current.delete('matches'); }
  }, []);

  const fetchAffiliatesData = useCallback(async (force = false) => {
    if (!force && (loaded.current.has('affiliates') || inFlight.current.has('affiliates'))) return;
    inFlight.current.add('affiliates');
    try {
      const res = await fetch('/api/gestor/affiliates', { cache: 'no-store' });
      if (res.ok) { const d = await res.json(); setAffiliates(d.items || []); loaded.current.add('affiliates'); }
    } catch {}
    finally { inFlight.current.delete('affiliates'); }
  }, []);

  const fetchRequestsData = useCallback(async (force = false) => {
    if (!force && (loaded.current.has('requests') || inFlight.current.has('requests'))) return;
    inFlight.current.add('requests');
    try {
      const res = await fetch('/api/gestor/requests', { cache: 'no-store' });
      if (res.ok) { const d = await res.json(); setRequests(d.items || []); loaded.current.add('requests'); }
    } catch {}
    finally { inFlight.current.delete('requests'); }
  }, []);

  const removeMatchOptimistic = useCallback((id: string) => {
    setMatches((prev) => prev.filter((m) => m.id !== id));
    setExternalMatches((prev) => prev.filter((m) => m.id !== id));
  }, []);

  useEffect(() => {
    const initialLoads = tab === 'coaches'
      ? [fetchCoachesData()]
      : tab === 'athletes'
        ? [fetchAthletesData(), fetchRequestsData()]
        : tab === 'solicitacoes'
          ? [fetchAthletesData(), fetchRequestsData()]
          : tab === 'matches'
            ? [fetchMatchesData()]
            : [];
    Promise.all(initialLoads).finally(() => setLoading(false));
  }, [tab, fetchCoachesData, fetchAthletesData, fetchMatchesData, fetchAffiliatesData, fetchRequestsData]);

  return {
    coaches, athletes, matches, externalMatches, affiliates, requests, loading,
    fetchCoachesData, fetchAthletesData, fetchMatchesData, fetchAffiliatesData, fetchRequestsData,
    removeMatchOptimistic,
  };
}
