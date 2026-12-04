import type { RankingType } from '@/lib/ranking/rankingConstants';
import type { AthleteForm } from './types';
import {
  BIRTH_DATE_INCOMPLETE_MESSAGE,
  BIRTH_DATE_REQUIRED_MESSAGE,
  type AthleteFormAge,
  evaluateAthleteFormAge,
} from './age-form.logic';
import { rankingsStateToPayload, type RankingState } from './edit-athlete-modal.logic';
import type { EditAthleteSavePayload } from './edit-athlete-modal.types';

interface AthleteLike {
  name: string;
  nickname?: string | null;
  cpf?: string | null;
  gender?: string | null;
  birthDate?: string | null;
  dominance?: string | null;
  backhand?: string | null;
  uf?: string | null;
  city?: string | null;
  club?: string | null;
  guardianName?: string | null;
  guardianCpf?: string | null;
  guardianPhone?: string | null;
  guardianContact?: string | null;
}

/** Hidrata o formulário de edição a partir dos dados do atleta. */
export function buildFormFromAthlete(athlete: AthleteLike): AthleteForm {
  const birthDate = athlete.birthDate ? new Date(athlete.birthDate) : null;
  return {
    name: athlete.name || '',
    nickname: athlete.nickname || '',
    cpf: athlete.cpf || '',
    gender: athlete.gender || '',
    birthDay: birthDate ? String(birthDate.getUTCDate()).padStart(2, '0') : '',
    birthMonth: birthDate ? String(birthDate.getUTCMonth() + 1).padStart(2, '0') : '',
    birthYear: birthDate ? String(birthDate.getUTCFullYear()) : '',
    dominance: athlete.dominance || '',
    backhand: athlete.backhand || '',
    uf: athlete.uf || '',
    city: athlete.city || '',
    club: athlete.club || '',
    guardianName: athlete.guardianName || '',
    guardianCpf: athlete.guardianCpf || '',
    guardianPhone: athlete.guardianPhone || '',
    guardianContact: athlete.guardianContact || '',
  };
}

/**
 * Portões de salvamento (§10.1): menor — ou potencialmente menor por falta de
 * data completa — exige `dd/mm/aaaa` e os dados do responsável legal.
 */
export function validateAthleteSave(
  form: AthleteForm,
  formAge: AthleteFormAge,
): string | null {
  if (!formAge.isCivilMinor) return null;
  if (!formAge.hasFullBirthDate) {
    return form.birthYear.trim() ? BIRTH_DATE_INCOMPLETE_MESSAGE : BIRTH_DATE_REQUIRED_MESSAGE;
  }
  if (!form.guardianName?.trim() || !form.guardianCpf?.trim()) {
    return 'Para menores de 18 anos, preencha os dados do responsável legal (Nome e CPF).';
  }
  return null;
}

/** Monta o payload de salvamento. A data só é enviada quando COMPLETA e
 *  válida (dd/mm/aaaa) — nunca se fabrica `01/01` a partir de um ano parcial. */
export function buildSavePayload(
  form: AthleteForm,
  rankings: Record<RankingType, RankingState>,
): EditAthleteSavePayload {
  const birthDate = evaluateAthleteFormAge(form.birthYear, form.birthMonth, form.birthDay).birthDateIso ?? undefined;
  return {
    name: form.name.trim(),
    nickname: form.nickname?.trim() || undefined,
    cpf: form.cpf ? form.cpf.trim() : undefined,
    gender: form.gender || undefined,
    birthDate,
    dominance: form.dominance || undefined,
    backhand: form.backhand || undefined,
    rankings: rankingsStateToPayload(rankings),
    club: form.club || undefined,
    city: form.city || undefined,
    state: form.uf || undefined,
    isExternalClub: !form.club ? undefined : true,
    guardianName: form.guardianName?.trim() || undefined,
    guardianCpf: form.guardianCpf ? form.guardianCpf.replace(/\D/g, '') : undefined,
    guardianPhone: form.guardianPhone?.trim() || undefined,
    guardianContact: form.guardianContact?.trim() || undefined,
  };
}
