import { useCallback, useEffect, useRef, useState } from 'react';
import type { DashboardMatchPayload } from '@/components/dashboard/MatchCard';
import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime';
import { loadInitialDashboardMatches } from './dashboard-matches-initial-load';
import { fetchMatchesEndpoint } from './use-dashboard-matches-fetch';
import { EMPTY_MATCH_PAGE, buildMatchesUrl, reducePage, type MatchPage } from './dashboard-matches-page.logic';

type MatchPages = Record<string, MatchPage>;

/** Cache paginado de `/api/matches` por aba (`stateKey`), com refresh e "Carregar mais". */
export function useMatchPages(
  stateKey: string,
  router?: AppRouterInstance | null,
  options?: { skipMatches?: boolean },
) {
  const skipMatches = Boolean(options?.skipMatches);
  const [pages, setPages] = useState<MatchPages>({});
  const [suspendedFromApi, setSuspendedFromApi] = useState<DashboardMatchPayload[]>([]);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);
  const routerRef = useRef(router ?? null);
  routerRef.current = router ?? null;
  const pagesRef = useRef(pages);
  pagesRef.current = pages;
  const loadedKeysRef = useRef<Set<string>>(new Set());
  const suspendedDoneRef = useRef(false);
  const authDoneRef = useRef(false);
  const loadingMoreRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);

  const loadPage = useCallback(
    async (key: string, o: { cursor?: string | null; append?: boolean; controller?: AbortController } = {}) => {
      const result = await fetchMatchesEndpoint(buildMatchesUrl(key, o.cursor), routerRef.current, o.controller);
      setPages((prev) => {
        const next = reducePage(prev[key], result, Boolean(o.append), Boolean(o.controller?.signal.aborted));
        return next ? { ...prev, [key]: next } : prev;
      });
    },
    [],
  );

  useEffect(() => {
    const loadedKeys = loadedKeysRef.current;
    if (skipMatches && authDoneRef.current) return;
    if (!skipMatches && loadedKeys.has(stateKey)) return;
    if (!skipMatches) loadedKeys.add(stateKey);
    const controller = new AbortController();
    abortRef.current = controller;
    void loadInitialDashboardMatches({
      stateKey, skipMatches, controller, getRouter: () => routerRef.current, authDoneRef, suspendedDoneRef, loadPage,
      onPageMissing: (key) => setPages((prev) => ({ ...prev, [key]: { ...EMPTY_MATCH_PAGE, loaded: true } })),
      onSuspendedLoaded: setSuspendedFromApi,
    });
    return () => {
      controller.abort();
      if (!skipMatches && !pagesRef.current[stateKey]?.loaded) loadedKeys.delete(stateKey);
    };
  }, [stateKey, refreshTick, loadPage, skipMatches]);

  const refresh = useCallback(() => {
    abortRef.current?.abort();
    loadedKeysRef.current.delete(stateKey);
    setRefreshTick((tick) => tick + 1);
  }, [stateKey]);

  const loadMore = useCallback(async () => {
    const current = pagesRef.current[stateKey];
    if (!current?.loaded || !current.nextCursor || loadingMoreRef.current) return;
    loadingMoreRef.current = true;
    setLoadingMore(true);
    try {
      await loadPage(stateKey, { cursor: current.nextCursor, append: true });
    } finally {
      loadingMoreRef.current = false;
      setLoadingMore(false);
    }
  }, [stateKey, loadPage]);

  const removeMatch = useCallback((id: string) => {
    setPages((prev) => Object.fromEntries(Object.entries(prev).map(([k, p]) => [k, { ...p, matches: p.matches.filter((m) => m.id !== id) }])));
    setSuspendedFromApi((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const currentPage = pages[stateKey] ?? EMPTY_MATCH_PAGE;
  return {
    page: skipMatches ? { ...currentPage, loaded: true } : currentPage,
    suspendedFromApi,
    loadingMore,
    refresh,
    loadMore,
    removeMatch,
  };
}
