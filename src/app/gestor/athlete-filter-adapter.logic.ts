import type { AthleteItem } from './types';
import type { FilterableAthlete } from './affiliates-filter.logic';

/** Adapta AthleteItem do clube ao contrato compartilhado de filtragem. */
export function toFilterableAthlete(item: AthleteItem): FilterableAthlete & { item: AthleteItem } {
  const p = item.player;
  return {
    name: p.name,
    nickname: p.nickname,
    city: p.city ?? null,
    state: p.state ?? null,
    rankings: p.rankings ?? null,
    item,
  };
}
