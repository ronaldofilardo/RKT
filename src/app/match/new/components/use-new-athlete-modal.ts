'use client';

import { useEffect } from 'react';
import type { Athlete } from '../types';
import { useNewAthleteModalForm } from './use-new-athlete-modal-form';
import { useNewAthleteModalClub } from './use-new-athlete-modal-club';
import { useNewAthleteModalRankings } from './use-new-athlete-modal-rankings';
import { useNewAthleteModalFocus } from './use-new-athlete-modal-focus';

interface UseNewAthleteModalOptions {
  isOpen: boolean;
  onClose: () => void;
  onCreated: (athlete: Athlete) => void;
  myClub?: boolean;
  ctId?: string | null;
}

export function useNewAthleteModal({
  isOpen,
  onClose,
  onCreated,
  myClub = false,
  ctId = null,
}: UseNewAthleteModalOptions) {
  const { nameInputRef } = useNewAthleteModalFocus(isOpen);

  const {
    submitting, error, form, setForm, nickname, setNickname,
    isAvulso, setIsAvulso, rankings, setRankings, submitNewAthleteForm, resetForm,
  } = useNewAthleteModalForm({ onCreated, onClose, myClub, ctId });

  const { clubData, setClubData } = useNewAthleteModalClub({ isOpen, myClub, ctId });
  const { age } = useNewAthleteModalRankings({ form, setRankings });

  useEffect(() => {
    if (!isOpen) { resetForm(); setClubData(null); }
  }, [isOpen, resetForm, setClubData]);

  useEffect(() => {
    if (!clubData || isAvulso) return;
    setForm((prev) => ({ ...prev, uf: clubData.uf, city: clubData.city, club: clubData.club }));
  }, [clubData, isAvulso, setForm]);

  const handleToggleAvulso = (checked: boolean) => {
    setIsAvulso(checked);
    if (checked && myClub && ctId) {
      setForm((prev) => ({ ...prev, uf: '', city: '', club: '' }));
    } else if (!checked && clubData) {
      setForm((prev) => ({ ...prev, uf: clubData.uf, city: clubData.city, club: clubData.club }));
    }
  };

  return {
    submitting, error, nameInputRef, form, setForm, nickname, setNickname,
    isAvulso, handleToggleAvulso, rankings, setRankings, age, submitNewAthleteForm,
    clubData, setClubData, resetForm,
  };
}