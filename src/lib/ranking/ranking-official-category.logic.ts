export const MATCH_CATEGORIES = ['INFANTIL', 'JUVENIL', 'ADULTO', 'VETERANO'] as const;
export type MatchCategory = (typeof MATCH_CATEGORIES)[number];

export const MATCH_CATEGORY_LABELS: Record<MatchCategory, string> = {
  INFANTIL: 'Kids',
  JUVENIL: 'Infanto-juvenil',
  ADULTO: 'Adulto',
  VETERANO: 'Veterano',
};

export const MATCH_CATEGORY_AGE_LABELS: Record<MatchCategory, string> = {
  INFANTIL: 'Até 12 anos',
  JUVENIL: '13 a 18 anos',
  ADULTO: '19–34 anos',
  VETERANO: '35+ anos',
};

export function getMatchCategoriesForAge(age: number): MatchCategory[] {
  if (age < 11) return [];
  if (age <= 12) return ['INFANTIL', 'JUVENIL'];
  if (age <= 18) return ['JUVENIL', 'ADULTO'];
  if (age < 35) return ['ADULTO'];
  return ['VETERANO'];
}

export interface OfficialCategoryInfo {
  label: string;
  ageLabel: string;
}

const OFFICIAL_CATEGORY_BANDS: Array<{ maxAge: number; info: OfficialCategoryInfo }> = [
  { maxAge: 12, info: { label: 'Infanto-juvenil', ageLabel: '11/12 anos (até 12 anos)' } },
  { maxAge: 14, info: { label: 'Infanto-juvenil', ageLabel: '13/14 anos (até 14 anos)' } },
  { maxAge: 16, info: { label: 'Infanto-juvenil', ageLabel: '15/16 anos (até 16 anos)' } },
  { maxAge: 18, info: { label: 'Infanto-juvenil', ageLabel: '17/18 anos (até 18 anos)' } },
  { maxAge: 34, info: { label: 'Adulto', ageLabel: '19 a 34 anos' } },
  { maxAge: 39, info: { label: 'Veterano', ageLabel: '35 a 39 anos' } },
  { maxAge: 44, info: { label: 'Veterano', ageLabel: '40 a 44 anos' } },
  { maxAge: 49, info: { label: 'Veterano', ageLabel: '45 a 49 anos' } },
  { maxAge: 54, info: { label: 'Veterano', ageLabel: '50 a 54 anos' } },
  { maxAge: 59, info: { label: 'Veterano', ageLabel: '55 a 59 anos' } },
  { maxAge: 64, info: { label: 'Veterano', ageLabel: '60 a 64 anos' } },
  { maxAge: 69, info: { label: 'Veterano', ageLabel: '65 a 69 anos' } },
  { maxAge: 74, info: { label: 'Veterano', ageLabel: '70 a 74 anos' } },
];

/**
 * Retorna a categoria oficial estrita do atleta com base na idade/ano de nascimento.
 */
export function getOfficialCategoryForAge(age: number): OfficialCategoryInfo | null {
  if (age < 11 || age > 90) return null;
  return OFFICIAL_CATEGORY_BANDS.find((band) => age <= band.maxAge)?.info
    ?? { label: 'Veterano', ageLabel: '75+ anos' };
}
