import { ADULT_AGE, isMinor } from '@/core/access/age';
import { calculateAgeFromYear } from '@/lib/ranking/rankingConstants';

export interface AthleteFormAge {
  /** Idade esportiva (apenas ano). `null` quando o ano é inválido ou futuro. */
  sportAge: number | null;
  /** Menor civil — ou potencialmente menor por falta de data completa. */
  isCivilMinor: boolean;
  /** Dia, mês e ano preenchidos e formando uma data real de calendário. */
  hasFullBirthDate: boolean;
  /** Data normalizada `YYYY-MM-DD`; `null` quando incompleta/inválida. */
  birthDateIso: string | null;
  /** Idade decimal `(hoje − nascimento) ÷ 365,25`; `null` sem data completa. */
  decimalAge: number | null;
}

const MS_PER_TROPICAL_YEAR = 365.25 * 24 * 60 * 60 * 1000;

export const BIRTH_DATE_REQUIRED_MESSAGE =
  'Data de nascimento é obrigatória: informe dia, mês e ano (dd/mm/aaaa).';

export const BIRTH_DATE_INCOMPLETE_MESSAGE =
  'Informe a data de nascimento completa (dd/mm/aaaa). Enquanto a data estiver incompleta o atleta é tratado como potencialmente menor de idade.';

function parseStrictCalendarDate(year: number, hasValidYear: boolean, monthRaw: string, dayRaw: string): { month: number; day: number } | null {
  if (!hasValidYear || !monthRaw || !dayRaw) return null;
  const month = Number.parseInt(monthRaw, 10);
  const day = Number.parseInt(dayRaw, 10);
  if (!Number.isInteger(month) || !Number.isInteger(day)) return null;
  const d = new Date(Date.UTC(year, month - 1, day));
  return d.getUTCFullYear() === year && d.getUTCMonth() === month - 1 && d.getUTCDate() === day ? { month, day } : null;
}

function resolveCivilMinorFlag(fullDate: { year: number; month: number; day: number } | null, sportAge: number | null): boolean {
  if (fullDate) return isMinor(new Date(Date.UTC(fullDate.year, fullDate.month - 1, fullDate.day)));
  return sportAge !== null ? sportAge <= ADULT_AGE : true;
}

export function evaluateAthleteFormAge(
  birthYear?: string | null,
  birthMonth?: string | null,
  birthDay?: string | null,
): AthleteFormAge {
  const yearRaw = (birthYear ?? '').trim();
  const year = Number.parseInt(yearRaw, 10);
  const hasValidYear = yearRaw !== '' && Number.isInteger(year) && year >= 1900 && year <= 2100;
  const computedSportAge = hasValidYear ? calculateAgeFromYear(year) : null;
  const sportAge = computedSportAge !== null && computedSportAge >= 0 ? computedSportAge : null;

  const cal = parseStrictCalendarDate(year, hasValidYear, (birthMonth ?? '').trim(), (birthDay ?? '').trim());
  const birthDateIso = cal ? `${year}-${String(cal.month).padStart(2, '0')}-${String(cal.day).padStart(2, '0')}` : null;
  const elapsed = cal ? (Date.now() - Date.UTC(year, cal.month - 1, cal.day)) / MS_PER_TROPICAL_YEAR : -1;
  const decimalAge = cal && elapsed >= 0 ? elapsed : null;

  return {
    sportAge,
    isCivilMinor: resolveCivilMinorFlag(cal ? { year, ...cal } : null, sportAge),
    hasFullBirthDate: Boolean(cal),
    birthDateIso,
    decimalAge,
  };
}
