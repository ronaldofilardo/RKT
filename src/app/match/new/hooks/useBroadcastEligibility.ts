'use client';

import { useEffect, useMemo, useState } from 'react';
import type { Athlete } from '../types';

export interface BroadcastEligibilityState {
  blockedPlayerIds: string[];
  blockedNames: string[];
  hasBlockedMinors: boolean;
  checking: boolean;
}

export function useBroadcastEligibility(
  selected: readonly (Athlete | null | undefined)[],
): BroadcastEligibilityState {
  const athletes = useMemo(
    () => selected.filter((a): a is Athlete => Boolean(a?.id)),
    [selected],
  );
  const idsKey = useMemo(
    () => Array.from(new Set(athletes.map((a) => a.id))).sort().join(','),
    [athletes],
  );

  const [blockedPlayerIds, setBlockedPlayerIds] = useState<string[]>([]);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    if (!idsKey) {
      setBlockedPlayerIds([]);
      setChecking(false);
      return;
    }

    const controller = new AbortController();
    setChecking(true);

    fetch(`/api/matches/broadcast-eligibility?playerIds=${encodeURIComponent(idsKey)}`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : { blockedPlayerIds: [] }))
      .then((json: { blockedPlayerIds?: string[] }) => {
        setBlockedPlayerIds(Array.isArray(json.blockedPlayerIds) ? json.blockedPlayerIds : []);
      })
      .catch((err: unknown) => {
        if ((err as { name?: string })?.name !== 'AbortError') setBlockedPlayerIds([]);
      })
      .finally(() => {
        if (!controller.signal.aborted) setChecking(false);
      });

    return () => controller.abort();
  }, [idsKey]);

  const blockedNames = useMemo(() => {
    const blockedSet = new Set(blockedPlayerIds);
    return athletes
      .filter((a) => blockedSet.has(a.id))
      .map((a) => a.name || a.nickname || 'Atleta');
  }, [athletes, blockedPlayerIds]);

  return {
    blockedPlayerIds,
    blockedNames,
    hasBlockedMinors: blockedPlayerIds.length > 0,
    checking,
  };
}
