'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { AthleteItem } from './types';
import type { ClubStatusFilter } from './status-filter-tabs';
import {
  INITIAL_AFFILIATES_FILTERS,
  extractUniqueRankingOrgs,
  extractUniqueStates,
  filterAffiliateAthletes,
  type AffiliatesFilterState,
} from './affiliates-filter.logic';
import { toFilterableAthlete } from './athlete-filter-adapter.logic';

/** Gerencia filtros client-side da sub-aba Meus atletas do gestor. */
export function useAthletesFilter(athletes: AthleteItem[], statusFilter: ClubStatusFilter) {
  const [filters, setFilters] = useState<AffiliatesFilterState>(INITIAL_AFFILIATES_FILTERS);

  useEffect(() => {
    setFilters(INITIAL_AFFILIATES_FILTERS);
  }, [statusFilter]);

  const filterable = useMemo(() => athletes.map(toFilterableAthlete), [athletes]);
  const states = useMemo(() => extractUniqueStates(filterable), [filterable]);
  const rankingOrgs = useMemo(() => extractUniqueRankingOrgs(filterable), [filterable]);

  const filteredAthletes = useMemo(
    () => filterAffiliateAthletes(filterable, filters).map((entry) => entry.item),
    [filterable, filters],
  );

  const onFilterChange = useCallback(
    <K extends keyof AffiliatesFilterState>(key: K, value: AffiliatesFilterState[K]) => {
      setFilters((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  const onReset = useCallback(() => {
    setFilters(INITIAL_AFFILIATES_FILTERS);
  }, []);

  return { filters, states, rankingOrgs, filteredAthletes, onFilterChange, onReset };
}
