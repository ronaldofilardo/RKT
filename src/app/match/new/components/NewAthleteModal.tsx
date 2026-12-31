'use client';

import { useEffect, useState } from 'react';
import { Modal } from '@/components/ui/modal';
import { NewAthleteModalForm } from './NewAthleteModalForm';
import { NewAthleteModalFooter } from './NewAthleteModalFooter';
import { NewAthleteCoachAlert } from './new-athlete-coach-alert';
import { NewAthleteAvulsoDedupHint } from './new-athlete-avulso-dedup-hint';
import { evaluateAthleteFormAge } from '@/app/atletas/age-form.logic';
import { toggleRankingEntry, updateRankingField } from '@/app/atletas/rankingLogic';
import { useNewAthleteModal } from './use-new-athlete-modal';
import { DiscardConfirmDialog } from '@/components/DiscardConfirmDialog';
import { useDismissConfirm } from '@/hooks/use-dismiss-confirm';
import type { Athlete } from '../types';

interface NewAthleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: (athlete: Athlete) => void;
  myClub?: boolean;
  ctId?: string | null;
}

export function NewAthleteModal({
  isOpen, onClose, onCreated, myClub = false, ctId = null,
}: NewAthleteModalProps) {
  const [isDirty, setIsDirty] = useState(false);
  const {
    submitting, error, nameInputRef, form, setForm, nickname, setNickname,
    isAvulso, handleToggleAvulso, rankings, setRankings, age, submitNewAthleteForm,
  } = useNewAthleteModal({ isOpen, onClose, onCreated, myClub, ctId });

  useEffect(() => { if (isOpen) setIsDirty(false); }, [isOpen]);

  const setFormTracked: typeof setForm = (action) => { setIsDirty(true); setForm(action); };
  const dismiss = useDismissConfirm({ onClose, isBusy: submitting, enabled: isDirty });
  const isParticular = Boolean(myClub && !ctId);
  const formAge = evaluateAthleteFormAge(form.birthYear, form.birthMonth, form.birthDay);
  const isMinorBlocked = !isAvulso && isParticular && formAge.isCivilMinor;
  const canSubmit = !submitting && Boolean(form.name.trim()) && !isMinorBlocked;

  if (!isOpen) return null;

  return (
    <>
      <Modal
        open={isOpen}
        onClose={dismiss.requestDismiss}
        size="xl-form"
        showCloseButton={false}
        ariaLabelledBy="new-athlete-title"
        closeOnBackdrop={!submitting}
        closeOnEscape={!submitting && !dismiss.isConfirmOpen}
        panelClassName="overflow-auto"
      >
        <div className="sticky top-0 bg-telemetry-elevated border-b border-telemetry-border/15 px-6 py-4 flex items-center justify-between z-10">
          <div>
            <h2 id="new-athlete-title" className="text-xl font-bold text-telemetry-text-primary">Novo Atleta</h2>
            <p className="text-xs text-telemetry-text-muted">Preencha os dados do jogador</p>
          </div>
          <button type="button" onClick={dismiss.requestDismiss} aria-label="Fechar" className="text-telemetry-text-muted hover:text-telemetry-text-primary text-2xl p-1 transition-colors cursor-pointer">
            ×
          </button>
        </div>
        <form method="post" onSubmit={submitNewAthleteForm} className="p-6 space-y-4">
          {error && (
            <div role="alert" className="p-3 bg-telemetry-error/10 border border-telemetry-error/30 text-telemetry-error dark:text-red-300 text-sm rounded-lg">{error}</div>
          )}
          {myClub && !isParticular && !isAvulso && (
            <div className="p-2.5 bg-telemetry-volt/10 border border-telemetry-volt/30 text-telemetry-volt text-xs rounded-lg">
              Este atleta será vinculado ao seu clube.
            </div>
          )}
          <NewAthleteCoachAlert isParticular={isParticular && !isAvulso} isMinor={formAge.isCivilMinor} age={age} />
          <NewAthleteAvulsoDedupHint isAvulso={isAvulso} name={form.name} onSelectExisting={(existing) => { onCreated(existing); onClose(); }} />

          <NewAthleteModalForm
            form={form} setForm={setFormTracked} rankings={rankings} setRankings={setRankings}
            nickname={nickname} onNicknameChange={(v) => { setIsDirty(true); setNickname(v); }}
            age={age} submitting={submitting} nameInputRef={nameInputRef}
            myClub={myClub && !!ctId}
            isAvulso={isAvulso}
            onToggleAvulso={(c) => { setIsDirty(true); handleToggleAvulso(c); }}
            onRankingToggle={(type) => { setIsDirty(true); toggleRankingEntry(setRankings, type); }}
            onRankingFieldChange={(type, field, value) => { setIsDirty(true); updateRankingField(setRankings, type, field, value); }}
          />

          <NewAthleteModalFooter submitting={submitting} canSubmit={canSubmit} onClose={dismiss.requestDismiss} />
        </form>
      </Modal>
      <DiscardConfirmDialog open={dismiss.isConfirmOpen} onConfirm={dismiss.confirmDismiss} onCancel={dismiss.cancelDismiss} />
    </>
  );
}
