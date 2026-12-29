'use client';

import { useState, useCallback } from 'react';
import type { AthleteForm } from '@/app/atletas/types';
import { buildAthletePayload, validateAthleteForm } from './new-athlete-modal.logic';
import { playersClient } from '@/services/playersClient';
import type { RankingType } from '@/lib/ranking/rankingConstants';
import type { RankingState } from '@/app/atletas/rankingLogic';
import { initialRankings } from '@/app/atletas/rankingLogic';

const EMPTY_FORM: AthleteForm = {
  name: '', gender: '', birthDay: '', birthMonth: '', birthYear: '',
  dominance: '', backhand: '', uf: '', city: '', club: '',
};

function enrichNewAthletePayload(
  form: AthleteForm,
  rankings: Record<RankingType, RankingState>,
  isAvulso: boolean,
  myClub: boolean,
  ctId: string | null,
  nickname: string,
): Record<string, unknown> {
  const payload = buildAthletePayload(form, rankings, isAvulso) as Record<string, unknown>;
  payload.myClub = isAvulso ? false : myClub;
  if (isAvulso) return payload;
  if (myClub && ctId) payload.ctId = ctId;
  if (form.uf) payload.state = form.uf;
  if (form.city) payload.city = form.city;
  if (form.club) payload.club = form.club;
  if (nickname.trim()) payload.nickname = nickname.trim();
  return payload;
}

export function useNewAthleteModalForm({
  onCreated, onClose, myClub = false, ctId = null,
}: { onCreated: (a: { id: string; name: string; gender?: string; age?: number; dominance?: string; backhand?: string; ranking?: number; club?: string | null; city?: string | null; state?: string | null; isAvulso?: boolean }) => void; onClose: () => void; myClub?: boolean; ctId?: string | null; }) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<AthleteForm>({ ...EMPTY_FORM });
  const [nickname, setNickname] = useState('');
  const [isAvulso, setIsAvulso] = useState(false);
  const [rankings, setRankings] = useState<Record<RankingType, RankingState>>(initialRankings());

  const resetForm = useCallback(() => {
    setForm({ ...EMPTY_FORM }); setNickname(''); setIsAvulso(false); setRankings(initialRankings()); setError(null);
  }, []);

  const submitNewAthleteForm = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validateAthleteForm(form, isAvulso);
    if (validationError) { setError(validationError); return; }

    setSubmitting(true); setError(null);
    try {
      const token = sessionStorage.getItem('access_token');
      const payload = enrichNewAthletePayload(form, rankings, isAvulso, myClub, ctId, nickname);
      const json = await playersClient.create(payload, token);
      const player = json?.data || json;
      onCreated({
        id: player.id, name: player.name, gender: player.gender, age: player.age,
        dominance: player.dominance, backhand: player.backhand, ranking: player.ranking,
        club: player.club ?? null, city: player.city ?? null, state: player.state ?? null, isAvulso,
      });
      resetForm();
      onClose();
    } catch (err) { setError(err instanceof Error ? err.message : 'Erro ao criar atleta. Tente novamente.'); }
    finally { setSubmitting(false); }
  }, [form, nickname, isAvulso, rankings, myClub, ctId, onCreated, onClose, resetForm]);

  return {
    submitting, error, form, setForm, nickname, setNickname,
    isAvulso, setIsAvulso, rankings, setRankings, submitNewAthleteForm, resetForm,
  };
}
