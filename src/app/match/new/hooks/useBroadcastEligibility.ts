'use client';

import { useEffect, useMemo, useState } from 'react';
import type { Athlete } from '../types';

export interface BroadcastEligibilityState {
  blockedPlayerIds: string[];
  blockedNames: string[];
  avulsoPlayerIds: string[];
  avulsoNames: string[];
  hasBlockedMinors: boolean;
  hasAvulso: boolean;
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
  const [avulsoPlayerIds, setAvulsoPlayerIds] = useState<string[]>([]);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    if (!idsKey) {
      setBlockedPlayerIds([]);
      setAvulsoPlayerIds([]);
      setChecking(false);
      return;
    }

    const controller = new AbortController();
    setChecking(true);

    fetch(`/api/matches/broadcast-eligibility?playerIds=${encodeURIComponent(idsKey)}`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : { blockedPlayerIds: [], avulsoPlayerIds: [] }))
      .then((json: { blockedPlayerIds?: string[]; avulsoPlayerIds?: string[] }) => {
        setBlockedPlayerIds(Array.isArray(json.blockedPlayerIds) ? json.blockedPlayerIds : []);
        setAvulsoPlayerIds(Array.isArray(json.avulsoPlayerIds) ? json.avulsoPlayerIds : []);
      })
      .catch((err: unknown) => {
        if ((err as { name?: string })?.name !== 'AbortError') {
          setBlockedPlayerIds([]);
          setAvulsoPlayerIds([]);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setChecking(false);
      });

    return () => controller.abort();
  }, [idsKey]);

  const blockedNames = useMemo(() => {
    const blockedSet = new Set(blockedPlayerIds);
    return athletes.filter((a) => blockedSet.has(a.id)).map((a) => a.name || a.nickname || 'Atleta');
  }, [athletes, blockedPlayerIds]);

  const avulsoNames = useMemo(() => {
    const avulsoSet = new Set(avulsoPlayerIds);
    return athletes.filter((a) => avulsoSet.has(a.id)).map((a) => a.name || a.nickname || 'Atleta');
  }, [athletes, avulsoPlayerIds]);

  return {
    blockedPlayerIds,
    blockedNames,
    avulsoPlayerIds,
    avulsoNames,
    hasBlockedMinors: blockedPlayerIds.length > 0,
    hasAvulso: avulsoPlayerIds.length > 0,
    checking,
  };
}
