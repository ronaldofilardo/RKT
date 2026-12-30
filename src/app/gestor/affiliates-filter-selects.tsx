'use client';

import type { AffiliatesFilterState } from './affiliates-filter.logic';
import { FilterSelect } from './affiliates-filter-select';

interface AffiliatesFilterSelectsProps {
  idPrefix: string;
  showAffiliation: boolean;
  filters: AffiliatesFilterState;
  clubs: string[];
  states: string[];
  rankingOrgs: string[];
  onFilterChange: <K extends keyof AffiliatesFilterState>(key: K, value: AffiliatesFilterState[K]) => void;
}

export function AffiliatesFilterSelects({
  idPrefix, showAffiliation, filters, clubs, states, rankingOrgs, onFilterChange,
}: AffiliatesFilterSelectsProps) {
  return (
    <>
      {showAffiliation && (
        <FilterSelect idPrefix={idPrefix} label="Afiliação" value={filters.affiliation} onChange={(e) => onFilterChange('affiliation', e.target.value)}>
          <option value="ALL">Todas</option>
          <option value="WITH_CLUB">Com Academia</option>
          <option value="WITH_COACH">Com Treinador</option>
          <option value="UNAFFILIATED">Independente / Sem vínculo</option>
          {clubs.length > 0 && (
            <optgroup label="Clubes">
              {clubs.map((c) => (<option key={c} value={`CLUB:${c}`}>{c}</option>))}
            </optgroup>
          )}
        </FilterSelect>
      )}

      <FilterSelect idPrefix={idPrefix} label="Localidade" value={filters.location} onChange={(e) => onFilterChange('location', e.target.value)}>
        <option value="ALL">Todas</option>
        {states.map((st) => (<option key={st} value={`STATE:${st}`}>{st}</option>))}
        <option value="NONE">Não informada</option>
      </FilterSelect>

      <FilterSelect idPrefix={idPrefix} label="Rankings" value={filters.ranking} onChange={(e) => onFilterChange('ranking', e.target.value)}>
        <option value="ALL">Todos</option>
        <option value="WITH_RANKING">Com ranking</option>
        <option value="WITHOUT_RANKING">Sem ranking</option>
        {rankingOrgs.length > 0 && (
          <optgroup label="Entidades">
            {rankingOrgs.map((org) => (<option key={org} value={`ORG:${org}`}>{org}</option>))}
          </optgroup>
        )}
      </FilterSelect>
    </>
  );
}
