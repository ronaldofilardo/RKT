import { useState, useCallback, useRef, type MutableRefObject } from 'react';
import { extractErrorMessage } from '@/lib/error-parser';
import type { ClubMatchItem } from './types';
import type { AffiliateAthleteItem } from './affiliates.types';
import {
  mergeUniqueById, fetchMatchesPage, fetchAffiliatesPage, type GestorTabKey,
} from './use-gestor-paginated-fetch.logic';

interface PaginatedListsDeps {
  loaded: MutableRefObject<Set<string>>;
  inFlight: MutableRefObject<Set<string>>;
  setTabLoading: (key: GestorTabKey, val: boolean) => void;
  setTabError: (key: GestorTabKey, err: string | null) => void;
}

export function useGestorPaginatedLists({ loaded, inFlight, setTabLoading, setTabError }: PaginatedListsDeps) {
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
    inFlight.current.add('matches'); setTabLoading('matches', true); setTabError('matches', null);
    try {
      const page = await fetchMatchesPage(0);
      if (page.ok) {
        setMatches(page.items); setExternalMatches(page.externalItems);
        setMatchesTotal(page.total); setMatchesHasMore(page.hasMore);
        matchesNextOffset.current = page.nextOffset; loaded.current.add('matches');
      } else { setTabError('matches', page.error); }
    } catch (err) {
      setTabError('matches', extractErrorMessage(err, 'Não foi possível carregar as partidas do clube.'));
    } finally { inFlight.current.delete('matches'); setTabLoading('matches', false); }
  }, [loaded, inFlight, setTabLoading, setTabError]);

  const loadMoreMatches = useCallback(async () => {
    const offset = matchesNextOffset.current;
    if (offset === null || loadingMoreMatches) return;
    setLoadingMoreMatches(true);
    try {
      const page = await fetchMatchesPage(offset);
      if (page.ok) {
        setMatches((p) => mergeUniqueById(p, page.items)); setMatchesTotal(page.total);
        setMatchesHasMore(page.hasMore); matchesNextOffset.current = page.nextOffset;
      } else { setTabError('matches', page.error); }
    } catch (err) {
      setTabError('matches', extractErrorMessage(err, 'Não foi possível carregar mais partidas.'));
    } finally { setLoadingMoreMatches(false); }
  }, [loadingMoreMatches, setTabError]);

  const fetchAffiliatesData = useCallback(async (force = false) => {
    if (!force && (loaded.current.has('affiliates') || inFlight.current.has('affiliates'))) return;
    inFlight.current.add('affiliates'); setTabLoading('affiliates', true); setTabError('affiliates', null);
    try {
      const page = await fetchAffiliatesPage(0);
      if (page.ok) {
        setAffiliates(page.items); setAffiliatesHasMore(page.hasMore);
        affiliatesNextOffset.current = page.nextOffset; loaded.current.add('affiliates');
      } else { setTabError('affiliates', page.error); }
    } catch (err) {
      setTabError('affiliates', extractErrorMessage(err, 'Não foi possível carregar os atletas gerais.'));
    } finally { inFlight.current.delete('affiliates'); setTabLoading('affiliates', false); }
  }, [loaded, inFlight, setTabLoading, setTabError]);

  const loadMoreAffiliates = useCallback(async () => {
    const offset = affiliatesNextOffset.current;
    if (offset === null || loadingMoreAffiliates) return;
    setLoadingMoreAffiliates(true);
    try {
      const page = await fetchAffiliatesPage(offset);
      if (page.ok) {
        setAffiliates((p) => mergeUniqueById(p, page.items));
        setAffiliatesHasMore(page.hasMore); affiliatesNextOffset.current = page.nextOffset;
      } else { setTabError('affiliates', page.error); }
    } catch (err) {
      setTabError('affiliates', extractErrorMessage(err, 'Não foi possível carregar mais atletas.'));
    } finally { setLoadingMoreAffiliates(false); }
  }, [loadingMoreAffiliates, setTabError]);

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
