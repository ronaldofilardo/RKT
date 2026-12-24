'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import type { SpectatorView, SpectatorFeedStatus, SpectatorRhythmState, SpectatorCorrectionAlert } from '@/core/spectate/types';
import { diffFeedViews } from '@/core/spectate/correction-diff';
import { fetchSpectatorFeedOnce, isAbortError } from './spectator-feed-request.logic';

const MAX_SESSION_DURATION_MS = 3 * 60 * 60 * 1000; // 3 horas

export interface SpectatorFeedOptions {
  /** true (padrão): polling automático. false: só busca ao montar e quando `refresh()` é chamado. */
  autoPoll?: boolean;
  /** Piso (ms) para o intervalo de polling automático. Padrão 0 = respeita o ritmo do servidor. */
  minPollMs?: number;
  /** Intervalo fixo (ms) quando `autoPoll` está ativo; reinicia a partir da última atualização (manual ou automática). */
  pollIntervalMs?: number;
}

export function useSpectatorFeed(matchId: string, options: SpectatorFeedOptions = {}) {
  const { autoPoll = true, minPollMs = 0, pollIntervalMs } = options;
  const [view, setView] = useState<SpectatorView | null>(null);
  const [status, setStatus] = useState<SpectatorFeedStatus>('LIVE');
  const [ageSeconds, setAgeSeconds] = useState<number | null>(null);
  const [rhythm, setRhythm] = useState<SpectatorRhythmState | null>(null);
  const [correctionAlert, setCorrectionAlert] = useState<SpectatorCorrectionAlert | null>(null);
  const [isClientOffline, setIsClientOffline] = useState(false); const [isRevoked, setIsRevoked] = useState(false);
  const [isNotFound, setIsNotFound] = useState(false); const [isSessionExpired, setIsSessionExpired] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null); const [isRefreshing, setIsRefreshing] = useState(false);
  const revRef = useRef(''); const viewRef = useRef<SpectatorView | null>(null);
  const startTimeRef = useRef(Date.now()); const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inFlightRef = useRef<Promise<void> | null>(null); const abortRef = useRef<AbortController | null>(null);

  const fetchFeed = useCallback((): Promise<void> => {
    if (inFlightRef.current) return inFlightRef.current;
    if (timerRef.current) clearTimeout(timerRef.current);
    const schedule = (ms: number) => { if (autoPoll) timerRef.current = setTimeout(() => { void fetchFeed(); }, ms); };
    if (!navigator.onLine) { setIsClientOffline(true); schedule(pollIntervalMs ?? 10_000); return Promise.resolve(); }
    if (autoPoll && Date.now() - startTimeRef.current > MAX_SESSION_DURATION_MS) { setIsSessionExpired(true); return Promise.resolve(); }
    const controller = new AbortController(); abortRef.current = controller;
    const run = (async () => {
      try {
        const res = await fetchSpectatorFeedOnce(matchId, revRef.current, controller.signal);
        if (controller.signal.aborted) return;
        if (res.status === 403) return setIsRevoked(true);
        if (res.status === 404) return setIsNotFound(true);
        const d = res.data as { status: SpectatorFeedStatus; signal?: { ageSeconds?: number | null }; rhythm: SpectatorRhythmState; view?: SpectatorView; rev: string; nextPollInMs?: number };
        setIsClientOffline(false); setStatus(d.status); setAgeSeconds(d.signal?.ageSeconds ?? null); setRhythm(d.rhythm); setLastUpdated(new Date());
        if (d.view) {
          const diff = diffFeedViews(viewRef.current, d.view);
          if (diff.alert) setCorrectionAlert(diff.alert);
          viewRef.current = d.view; setView(d.view);
        }
        revRef.current = d.rev;
        if (d.status !== 'FINISHED') schedule(pollIntervalMs ?? Math.max(d.nextPollInMs || 15_000, minPollMs));
      } catch (err) {
        if (controller.signal.aborted || (isAbortError(err) && controller.signal.aborted)) return;
        setIsClientOffline(true); schedule(pollIntervalMs ?? 20_000);
      } finally {
        if (abortRef.current === controller) { inFlightRef.current = null; abortRef.current = null; }
      }
    })();
    inFlightRef.current = run; return run;
  }, [matchId, autoPoll, minPollMs, pollIntervalMs]);

  const refresh = useCallback(async () => {
    setIsRefreshing(true);
    try { await fetchFeed(); } finally { setIsRefreshing(false); }
  }, [fetchFeed]);

  const resumeSession = useCallback(() => { startTimeRef.current = Date.now(); setIsSessionExpired(false); void fetchFeed(); }, [fetchFeed]);

  useEffect(() => {
    void fetchFeed();
    const onVis = () => { if (autoPoll && !document.hidden && !isSessionExpired) void fetchFeed(); };
    const onOnline = () => { if (autoPoll && !isSessionExpired) void fetchFeed(); };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('online', onOnline);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('online', onOnline);
      if (timerRef.current) clearTimeout(timerRef.current);
      abortRef.current?.abort();
    };
  }, [fetchFeed, isSessionExpired, autoPoll]);

  return {
    view, status, ageSeconds, rhythm, correctionAlert, isRevoked, isNotFound,
    clearCorrectionAlert: () => setCorrectionAlert(null),
    isClientOffline, isSessionExpired, resumeSession, lastUpdated, refresh, isRefreshing,
  };
}

export type SpectatorFeedState = ReturnType<typeof useSpectatorFeed>;
