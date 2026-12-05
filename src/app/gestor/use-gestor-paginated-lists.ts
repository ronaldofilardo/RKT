import { useState, useCallback, useRef, type MutableRefObject } from 'react';
import type { ClubMatchItem } from './types';
import type { AffiliateAthleteItem } from './affiliates.types';
import {
  mergeUniqueById, fetchMatchesPage, fetchAffiliatesPage, type GestorTabKey,
} from './use-gestor-paginated-fetch.logic';

interface PaginatedListsDeps {
  loaded: MutableRefObject<Set<string>>;
  inFlight: MutableRefObject<Set<string>>;
  setTabLoading: (key: GestorTabKey, val: boolean) => void;
}

export function useGestorPaginatedLists({ loaded, inFlight, setTabLoading }: PaginatedListsDeps) {
  const [matches, setMatches] = useState<ClubMatchItem[]>([]);
  const [externalMatches, setExternalMatches] = useState<ClubMatchItem[]>([]);
  const [matchesTotal, setMatchesTotal] = useState<number | null>(null);
  const [affiliates, setAffiliates] = useState<AffiliateAthleteItem[]>([]);
  const [matchesHasMore, setMatchesHasMore] = useState(false);
  const [loadingMoreMatches, setLoadingMoreMatches] = useState(false);
  const [affiliatesHasMore, setAffiliatesHasMore] = useState(false);
  const [loadingMoreAffiliates, setLoadingMoreAffiliates] = useState(false);
  const matchesNextOffset = useRef<number | null>(null);
  const affiliatesNextOffset = useRef<number | null>(null);

  const fetchMatchesData = useCallback(async (force = false) => {
    if (!force && (loaded.current.has('matches') || inFlight.current.has('matches'))) return;
    inFlight.current.add('matches'); setTabLoading('matches', true);
    try {
      const page = await fetchMatchesPage(0);
      if (page) {
        setMatches(page.items); setExternalMatches(page.externalItems);
        setMatchesTotal(page.total);
        setMatchesHasMore(page.hasMore); matchesNextOffset.current = page.nextOffset;
        loaded.current.add('matches');
      }
    } catch {} finally { inFlight.current.delete('matches'); setTabLoading('matches', false); }
  }, [loaded, inFlight, setTabLoading]);

  const loadMoreMatches = useCallback(async () => {
    const offset = matchesNextOffset.current;
    if (offset === null || loadingMoreMatches) return;
    setLoadingMoreMatches(true);
    try {
      const page = await fetchMatchesPage(offset);
      if (page) {
        setMatches((p) => mergeUniqueById(p, page.items));
        setMatchesTotal(page.total);
        setMatchesHasMore(page.hasMore); matchesNextOffset.current = page.nextOffset;
      }
    } catch {} finally { setLoadingMoreMatches(false); }
  }, [loadingMoreMatches]);

  const fetchAffiliatesData = useCallback(async (force = false) => {
    if (!force && (loaded.current.has('affiliates') || inFlight.current.has('affiliates'))) return;
    inFlight.current.add('affiliates'); setTabLoading('affiliates', true);
    try {
      const page = await fetchAffiliatesPage(0);
      if (page) {
        setAffiliates(page.items); setAffiliatesHasMore(page.hasMore);
        affiliatesNextOffset.current = page.nextOffset; loaded.current.add('affiliates');
      }
    } catch {} finally { inFlight.current.delete('affiliates'); setTabLoading('affiliates', false); }
  }, [loaded, inFlight, setTabLoading]);

  const loadMoreAffiliates = useCallback(async () => {
    const offset = affiliatesNextOffset.current;
    if (offset === null || loadingMoreAffiliates) return;
    setLoadingMoreAffiliates(true);
    try {
      const page = await fetchAffiliatesPage(offset);
      if (page) {
        setAffiliates((p) => mergeUniqueById(p, page.items));
        setAffiliatesHasMore(page.hasMore); affiliatesNextOffset.current = page.nextOffset;
      }
    } catch {} finally { setLoadingMoreAffiliates(false); }
  }, [loadingMoreAffiliates]);

  const removeMatchOptimistic = useCallback((id: string) => {
    setMatches((prev) => prev.filter((m) => m.id !== id));
    setExternalMatches((prev) => prev.filter((m) => m.id !== id));
  }, []);

  return {
    matches, externalMatches, matchesTotal, affiliates,
    matchesHasMore, loadingMoreMatches, loadMoreMatches,
    affiliatesHasMore, loadingMoreAffiliates, loadMoreAffiliates,
    fetchMatchesData, fetchAffiliatesData, removeMatchOptimistic,
  };
}
