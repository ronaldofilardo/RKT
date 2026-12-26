'use client';

import { useState, useEffect, useReducer, useCallback } from 'react';
import { formReducer, initialForm } from './point-details-logic';
import {
  getPointWinnerDetails,
  buildRallyDetails,
} from './point-details-modal.logic';
import { usePointDetailsSectionRefs } from './use-point-details-section-refs';
import type { UsePointDetailsModalOptions } from './use-point-details-modal.types';
import { usePointDetailsNote } from './use-point-details-note';
import {
  useHitterCandidates,
  useReceiverCandidates,
  useDoublesReceiverDefault,
  useDoublesHitterDefault,
} from './point-details-doubles-candidates.logic';

export type { PointDetailsDoublesInfo } from './use-point-details-modal.types';

function hasPointDetailsDraft(
  form: typeof initialForm,
  whereWinner: UsePointDetailsModalOptions['whereWinner'],
  howEnded: UsePointDetailsModalOptions['howEnded'],
  noteText: string,
  noteAudio: unknown,
): boolean {
  const editedBase = form.situacao !== (whereWinner ?? null) || form.tipo !== (howEnded ?? null);
  const hasDetails = [form.golpe, form.subtipo1, form.subtipo2, form.efeito, form.duracao, form.direcao, form.golpeEsp].some(Boolean);
  return editedBase || hasDetails || noteText.trim().length > 0 || Boolean(noteAudio);
}

export function usePointDetailsModal({
  winnerPlayerSide,
  currentServer,
  player1Name,
  player2Name,
  onConfirm,
  onCancel,
  doubles,
  howEnded,
  whereWinner,
}: UsePointDetailsModalOptions) {
  const [mounted, setMounted] = useState(false);
  const [showNotesModal, setShowNotesModal] = useState(false);
  const [form, dispatch] = useReducer(formReducer, null, () => ({
    ...initialForm,
    situacao: whereWinner ?? null,
    tipo: howEnded ?? null,
  }));
  const { noteText, noteAudio, persistNoteContent } = usePointDetailsNote();

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (whereWinner && form.situacao !== whereWinner) dispatch({ type: 'SET_SITUACAO', value: whereWinner });
    if (howEnded && form.tipo !== howEnded) dispatch({ type: 'SET_TIPO', value: howEnded });
  }, [whereWinner, howEnded, form.situacao, form.tipo]);

  const { vencedor, winnerName } = getPointWinnerDetails(
    winnerPlayerSide, currentServer, player1Name, player2Name
  );

  const hitterCandidates = useHitterCandidates(doubles, form, winnerPlayerSide);
  const receiverCandidates = useReceiverCandidates(doubles, currentServer);

  useDoublesReceiverDefault(doubles, form, dispatch);
  useDoublesHitterDefault(doubles, form, hitterCandidates, dispatch);

  const refs = usePointDetailsSectionRefs(form, vencedor, mounted);
  const cancelCurrentAction = useCallback(() => { onCancel(); }, [onCancel]);

  const canConfirm = Boolean(form.situacao && form.tipo && form.golpe);
  const isDirty = hasPointDetailsDraft(form, whereWinner, howEnded, noteText, noteAudio);

  const confirmPointDetails = useCallback(() => {
    const details = buildRallyDetails(form, vencedor, noteText);
    if (!details) return;
    onConfirm(details, noteAudio);
  }, [form, onConfirm, vencedor, noteText, noteAudio]);

  const discardChanges = useCallback(() => { onCancel(); }, [onCancel]);

  return {
    mounted,
    showCloseDialog: false,
    setShowCloseDialog: () => {},
    showNotesModal,
    setShowNotesModal,
    noteText,
    hasNoteAudio: Boolean(noteAudio),
    form,
    dispatch,
    refs,
    vencedor,
    winnerName,
    hitterCandidates,
    receiverCandidates,
    cancelCurrentAction,
    canConfirm,
    isDirty,
    confirmPointDetails,
    discardChanges,
    persistNoteContent,
  };
}
