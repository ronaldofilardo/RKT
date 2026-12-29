import { useEffect, useState, useMemo } from 'react';
import type { RankingType } from '@/lib/ranking/rankingConstants';
import { EMPTY_ATHLETE_FORM, type AthleteForm } from './types';
import {
  athleteToRankingsState,
  type RankingState,
} from './edit-athlete-modal.logic';
import type { EditAthleteModalProps, EditAthleteSavePayload } from './edit-athlete-modal.types';
import { buildFormFromAthlete, buildSavePayload, validateAthleteSave } from './edit-athlete-modal.submission';
import { evaluateAthleteFormAge } from './age-form.logic';
import { isAvulsoAthlete } from '@/core/athlete/athlete-kind';
import {
  toggleRankingEntry as toggleRankingEntryState,
  updateRankingField as updateRankingFieldState,
} from './ranking-logic-mutations';
import { calculateEffectiveAge, syncRankingsWithAgeAndGender } from './ranking-sync.logic';

interface UseEditAthleteModalParams {
  athlete?: EditAthleteModalProps['athlete'];
  isOpen?: boolean;
  isAvulsoCreate?: boolean;
  onSave: (data: EditAthleteSavePayload) => Promise<void>;
}

export function useEditAthleteModal({ athlete, isOpen, isAvulsoCreate, onSave }: UseEditAthleteModalParams) {
  const [form, setForm] = useState<AthleteForm>(EMPTY_ATHLETE_FORM);
  const [rankings, setRankings] = useState<Record<RankingType, RankingState>>(athleteToRankingsState(null));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen === false) return;
    if (!athlete) {
      setForm(EMPTY_ATHLETE_FORM);
      setRankings(athleteToRankingsState(null));
      setError(null);
      return;
    }
    const initialForm = buildFormFromAthlete(athlete);
    setForm(initialForm);
    const initialAge = calculateEffectiveAge(initialForm.birthYear, athlete.age);
    const initialRankings = athleteToRankingsState(athlete.rankings);
    setRankings(syncRankingsWithAgeAndGender(initialRankings, initialAge, initialForm.gender));
    setError(null);
  }, [athlete, isOpen]);

  const age = useMemo(
    () => calculateEffectiveAge(form.birthYear, athlete?.age),
    [form.birthYear, athlete?.age]
  );

  /**
   * Maioridade civil avaliada só pela data de nascimento completa. Sem data
   * completa o atleta é tratado como potencialmente menor (§10.1) — a coluna
   * `age` gravada no banco é calculada por ano e não prova maioridade.
   */
  const formAge = useMemo(
    () => evaluateAthleteFormAge(form.birthYear, form.birthMonth, form.birthDay),
    [form.birthYear, form.birthMonth, form.birthDay]
  );
  const isCivilMinor = formAge.isCivilMinor;

  useEffect(() => {
    setRankings((prev) => syncRankingsWithAgeAndGender(prev, age, form.gender));
  }, [age, form.gender]);

  // Handlers de ranking: mesma implementação usada em /match/new (DRY, R-04).
  const toggleRankingEntry = (type: RankingType) => toggleRankingEntryState(setRankings, type);
  const updateRankingField = (type: RankingType, field: keyof RankingState, value: string) =>
    updateRankingFieldState(setRankings, type, field, value);

  const saveEditedAthlete = async () => {
    if (!form.name.trim()) return;
    const isAvulsoRecord = Boolean((athlete && isAvulsoAthlete(athlete)) || (!athlete && isAvulsoCreate));
    const validationError = validateAthleteSave(form, formAge, isAvulsoRecord);
    if (validationError) {
      setError(validationError);
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSave(buildSavePayload(form, rankings));
      if (!athlete) setForm(EMPTY_ATHLETE_FORM);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar');
    } finally {
      setSaving(false);
    }
  };

  return {
    form, setForm, rankings, age, isCivilMinor, hasFullBirthDate: formAge.hasFullBirthDate, saving, error,
    toggleRankingEntry, updateRankingField, saveEditedAthlete,
  };
}
