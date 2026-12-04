import { RankingState, rankingsStateToPayload } from '@/app/atletas/rankingLogic';
import {
  BIRTH_DATE_INCOMPLETE_MESSAGE,
  BIRTH_DATE_REQUIRED_MESSAGE,
  evaluateAthleteFormAge,
} from '@/app/atletas/age-form.logic';
import type { AthleteForm } from '@/app/atletas/types';

export function buildAthletePayload(
  form: AthleteForm,
  rankings: Record<string, RankingState>,
  isAvulso = false,
) {
  if (isAvulso) {
    return {
      name: form.name.trim(),
      isAvulso: true,
    };
  }

  const rankingsPayload = rankingsStateToPayload(rankings);

  const formAge = evaluateAthleteFormAge(form.birthYear, form.birthMonth, form.birthDay);
  const birthDate = formAge.birthDateIso ?? undefined;

  const parsedYear = form.birthYear ? parseInt(form.birthYear, 10) : undefined;
  const birthYear = parsedYear && !isNaN(parsedYear) && parsedYear >= 1900 && parsedYear <= 2100
    ? parsedYear
    : undefined;

  return {
    name: form.name.trim(),
    gender: form.gender || undefined,
    birthDate,
    birthYear,
    dominance: form.dominance || undefined,
    backhand: form.backhand || undefined,
    rankings: Object.keys(rankingsPayload).length > 0 ? rankingsPayload : undefined,
  };
}

export function validateAthleteForm(form: AthleteForm, isAvulso = false): string | null {
  const trimmed = form.name?.trim() ?? '';
  if (!trimmed) {
    return 'Nome é obrigatório.';
  }
  if (trimmed.length < 2) {
    return 'Nome deve ter pelo menos 2 caracteres.';
  }
  if (!isAvulso) {
    // §10.1: sem data completa não há como provar maioridade → exigir dd/mm/aaaa
    // sempre que o atleta possa ser menor de idade.
    const formAge = evaluateAthleteFormAge(form.birthYear, form.birthMonth, form.birthDay);
    if (formAge.isCivilMinor && !formAge.hasFullBirthDate) {
      return form.birthYear.trim()
        ? BIRTH_DATE_INCOMPLETE_MESSAGE
        : BIRTH_DATE_REQUIRED_MESSAGE;
    }
  }
  return null;
}
