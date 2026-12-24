'use client';

import { NewAthleteModalForm } from './NewAthleteModalForm';
import { NewAthleteModalFooter } from './NewAthleteModalFooter';
import { NewAthleteCoachAlert } from './new-athlete-coach-alert';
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
  const {
    submitting, error, nameInputRef, form, setForm, nickname, setNickname,
    isAvulso, handleToggleAvulso, rankings, setRankings, age, submitNewAthleteForm,
  } = useNewAthleteModal({ isOpen, onClose, onCreated, myClub, ctId });
  const dismiss = useDismissConfirm({ onClose, isBusy: submitting });
  const isParticular = Boolean(myClub && !ctId);
  const formAge = evaluateAthleteFormAge(form.birthYear, form.birthMonth, form.birthDay);
  const isMinorBlocked = !isAvulso && isParticular && formAge.isCivilMinor;
  const canSubmit = !submitting && Boolean(form.name.trim()) && !isMinorBlocked;

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center" role="presentation"
      onKeyDown={(e) => { if (e.key === 'Escape' && !dismiss.isConfirmOpen) dismiss.requestDismiss(); }}
    >
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={dismiss.requestDismiss} role="button" tabIndex={-1} aria-label="Fechar modal"
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') dismiss.requestDismiss(); }}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-athlete-title"
        className="relative bg-telemetry-card border border-white/10 rounded-2xl shadow-2xl max-w-xl w-full mx-4 max-h-[90vh] overflow-auto"
      >
        <div className="sticky top-0 bg-telemetry-elevated border-b border-white/10 px-6 py-4 flex items-center justify-between z-10">
          <div>
            <h2 id="new-athlete-title" className="text-xl font-bold text-telemetry-text-primary">Novo Atleta</h2>
            <p className="text-xs text-telemetry-text-muted">Preencha os dados do jogador</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="text-telemetry-text-muted hover:text-telemetry-text-primary text-2xl p-1 transition-colors"
          >
            ×
          </button>
        </div>
        <form onSubmit={submitNewAthleteForm} className="p-6 space-y-4">
          {error && (
            <div role="alert" className="p-3 bg-telemetry-alert/10 border border-telemetry-alert/30 text-telemetry-alert text-sm rounded-lg">{error}</div>
          )}
          {myClub && !isParticular && !isAvulso && (
            <div className="p-2.5 bg-telemetry-volt/10 border border-telemetry-volt/30 text-telemetry-volt text-xs rounded-lg">
              Este atleta será vinculado ao seu clube.
            </div>
          )}
          <NewAthleteCoachAlert isParticular={isParticular && !isAvulso} isMinor={formAge.isCivilMinor} age={age} />

          <NewAthleteModalForm
            form={form} setForm={setForm} rankings={rankings} setRankings={setRankings}
            nickname={nickname} onNicknameChange={setNickname}
            age={age} submitting={submitting} nameInputRef={nameInputRef}
            myClub={myClub && !!ctId}
            isAvulso={isAvulso}
            onToggleAvulso={handleToggleAvulso}
            onRankingToggle={(type) => toggleRankingEntry(setRankings, type)}
            onRankingFieldChange={(type, field, value) => updateRankingField(setRankings, type, field, value)}
          />

          <NewAthleteModalFooter submitting={submitting} canSubmit={canSubmit} onClose={onClose} />
        </form>
      </div>
      <DiscardConfirmDialog open={dismiss.isConfirmOpen} onConfirm={dismiss.confirmDismiss} onCancel={dismiss.cancelDismiss} />
    </div>
  );
}
