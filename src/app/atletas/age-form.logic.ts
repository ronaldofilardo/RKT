import { ADULT_AGE, isMinor } from '@/core/access/age';
import { calculateAgeFromYear } from '@/lib/ranking/rankingConstants';

/**
 * Separa as duas idades que o RKT precisa, que eram misturadas no mesmo número:
 *
 * - `sportAge` — idade **esportiva** (ranking/categoria/classe): sempre
 *   `currentYear - birthYear`. Nunca subtrai um ano antes do aniversário.
 * - `isCivilMinor` — maioridade **civil** (LGPD/ECA Digital): avaliada na data
 *   de nascimento **completa** (`dd/mm/aaaa`) por `isMinor`.
 *
 * Precaução §10.1: sem data completa não há como provar maioridade → tratado
 * como menor. Com apenas o ano, a idade mínima possível é `sportAge - 1`
 * (o aniversário pode ainda não ter ocorrido), logo o atleta é *potencialmente*
 * menor enquanto `sportAge <= 18`.
 */
export interface AthleteFormAge {
  /** Idade esportiva (apenas ano). `null` quando o ano é inválido ou futuro. */
  sportAge: number | null;
  /** Menor civil — ou potencialmente menor por falta de data completa. */
  isCivilMinor: boolean;
  /** Dia, mês e ano preenchidos e formando uma data real de calendário. */
  hasFullBirthDate: boolean;
  /** Data normalizada `YYYY-MM-DD`; `null` quando incompleta/inválida. */
  birthDateIso: string | null;
  /**
   * Idade decimal `(hoje − nascimento) ÷ 365,25`; `null` sem data completa
   * (não se fabrica uma data para o cálculo).
   */
  decimalAge: number | null;
}

/** Um ano tropical médio em milissegundos (365,25 dias). */
const MS_PER_TROPICAL_YEAR = 365.25 * 24 * 60 * 60 * 1000;

export const BIRTH_DATE_REQUIRED_MESSAGE =
  'Data de nascimento é obrigatória: informe dia, mês e ano (dd/mm/aaaa).';

export const BIRTH_DATE_INCOMPLETE_MESSAGE =
  'Informe a data de nascimento completa (dd/mm/aaaa). Enquanto a data estiver incompleta o atleta é tratado como potencialmente menor de idade.';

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

  const monthRaw = (birthMonth ?? '').trim();
  const dayRaw = (birthDay ?? '').trim();
  const month = monthRaw === '' ? Number.NaN : Number.parseInt(monthRaw, 10);
  const day = dayRaw === '' ? Number.NaN : Number.parseInt(dayRaw, 10);

  // Date.UTC faz "rollover" (31/02 → 02/03), então a comparação rejeita
  // datas inexistentes no calendário e valores fora de faixa.
  let hasFullBirthDate = false;
  if (hasValidYear && Number.isInteger(month) && Number.isInteger(day)) {
    const d = new Date(Date.UTC(year, month - 1, day));
    hasFullBirthDate =
      d.getUTCFullYear() === year &&
      d.getUTCMonth() === month - 1 &&
      d.getUTCDate() === day;
  }

  const birthDateIso = hasFullBirthDate
    ? `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    : null;

  let decimalAge: number | null = null;
  if (birthDateIso !== null) {
    const elapsed = (Date.now() - Date.UTC(year, month - 1, day)) / MS_PER_TROPICAL_YEAR;
    decimalAge = elapsed >= 0 ? elapsed : null;
  }

  let isCivilMinor: boolean;
  if (birthDateIso !== null) {
    isCivilMinor = isMinor(new Date(Date.UTC(year, month - 1, day)));
  } else if (sportAge !== null) {
    isCivilMinor = sportAge <= ADULT_AGE;
  } else {
    // Sem ano válido (vazio, inválido ou futuro) → conservador (§10.1).
    isCivilMinor = true;
  }

  return { sportAge, isCivilMinor, hasFullBirthDate, birthDateIso, decimalAge };
}
