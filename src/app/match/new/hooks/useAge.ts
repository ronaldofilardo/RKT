import { useMemo } from 'react';
import { evaluateAthleteFormAge } from '@/app/atletas/age-form.logic';

/**
 * Idade **esportiva** (apenas o ano de nascimento) — a única que pode alimentar
 * `assignCategoryAutomatically` / rankings. A maioridade civil é avaliada à
 * parte por `evaluateAthleteFormAge(...).isCivilMinor` (data completa).
 */
export function useAge(birthYear: string, birthMonth?: string, birthDay?: string): number | null {
  return useMemo(
    () => evaluateAthleteFormAge(birthYear, birthMonth, birthDay).sportAge,
    [birthYear, birthMonth, birthDay],
  );
}
