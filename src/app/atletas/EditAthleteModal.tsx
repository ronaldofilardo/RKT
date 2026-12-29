'use client';

import { useEffect, useState } from 'react';
import { Modal } from '@/components/ui/modal';
import type { EditAthleteModalProps } from './edit-athlete-modal.types';
import { useEditAthleteModal } from './use-edit-athlete-modal';
import { EditAthleteModalFooter } from './edit-athlete-modal-footer';
import { AthleteEditTabs, type AthleteEditTab } from './components/AthleteEditTabs';
import { EditAthletePersonalTab } from './components/EditAthletePersonalTab';
import { EditAthleteTechnicalTab } from './components/EditAthleteTechnicalTab';
import { LinkAvulsoToPoolSection } from './components/link-avulso-to-pool-section';
import { NewAthleteCoachAlert } from '@/app/match/new/components/new-athlete-coach-alert';
import { DiscardConfirmDialog } from '@/components/DiscardConfirmDialog';
import { useDismissConfirm } from '@/hooks/use-dismiss-confirm';

export type { EditAthleteSavePayload } from './edit-athlete-modal.types';

function deriveEditModalCopy(params: {
  readOnly?: boolean; title?: string; saveLabel?: string; hasAthlete: boolean; athleteName?: string;
}) {
  const modalTitle = params.readOnly ? 'Ficha do Atleta' : (params.title ?? (params.hasAthlete ? 'Editar Atleta' : 'Novo Atleta'));
  const modalSubtitle = params.athleteName || 'Preencha os dados pessoais e técnicos';
  const footerSaveLabel = params.saveLabel ?? (params.hasAthlete ? 'Salvar Alterações' : 'Salvar Atleta');
  return { modalTitle, modalSubtitle, footerSaveLabel };
}

export function EditAthleteModal({
  athlete, isOpen, title, saveLabel, readOnly, showCpf, cpfRequired, guardianImmutable, isParticularCoach, isAvulsoCreate, onClose, onSave,
}: EditAthleteModalProps) {
  const [activeTab, setActiveTab] = useState<AthleteEditTab>('pessoais');
  const [isDirty, setIsDirty] = useState(false);
  const {
    form, setForm, rankings, age, isCivilMinor, hasFullBirthDate, saving, error,
    toggleRankingEntry, updateRankingField, saveEditedAthlete,
  } = useEditAthleteModal({ athlete, isOpen, isAvulsoCreate, onSave });

  useEffect(() => { if (isOpen) setIsDirty(false); }, [isOpen, athlete]);

  const setFormTracked: typeof setForm = (action) => { setIsDirty(true); setForm(action); };
  const dismiss = useDismissConfirm({ onClose, isBusy: saving, enabled: !readOnly && isDirty });

  if (!isOpen) return null;
  const isNewParticular = Boolean(isParticularCoach && !athlete);
  const isMinorBlocked = isNewParticular && isCivilMinor;
  const isKnownMinor = isCivilMinor && hasFullBirthDate;
  const isLocked = saving || Boolean(readOnly);
  const copy = deriveEditModalCopy({ readOnly, title, saveLabel, hasAthlete: Boolean(athlete), athleteName: athlete?.name });

  return (
    <>
      <Modal
        open={isOpen}
        onClose={dismiss.requestDismiss}
        size="xl-form"
        showCloseButton={false}
        ariaLabelledBy="edit-athlete-title"
        closeOnBackdrop={!saving}
        closeOnEscape={!saving && !dismiss.isConfirmOpen}
        panelClassName="overflow-hidden flex flex-col"
      >
        <div className="px-4 py-3 border-b border-telemetry-border/15 flex items-center justify-between bg-telemetry-elevated">
          <div>
            <h2 id="edit-athlete-title" className="text-base font-bold text-telemetry-text-primary">{copy.modalTitle}</h2>
            <p className="text-xs text-telemetry-text-muted">{copy.modalSubtitle}</p>
          </div>
          <button type="button" onClick={dismiss.requestDismiss} aria-label="Fechar modal" className="p-2 text-telemetry-text-muted hover:text-telemetry-text-primary hover:bg-telemetry-card/60 rounded-lg transition-colors cursor-pointer">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <div className="px-4 pt-3"><NewAthleteCoachAlert isParticular={isNewParticular} isMinor={isCivilMinor} age={age} /></div>
        <AthleteEditTabs activeTab={activeTab} onTabChange={setActiveTab} />
        <div className="p-4 space-y-3 overflow-y-auto flex-1">
          {error && <div role="alert" className="p-2 bg-telemetry-error/10 border border-telemetry-error/30 text-telemetry-error dark:text-red-300 rounded-lg text-sm">{error}</div>}
          <div id="panel-dados-pessoais" role="tabpanel" aria-labelledby="tab-dados-pessoais" className={activeTab === 'pessoais' ? 'block' : 'hidden'}>
            <EditAthletePersonalTab form={form} setForm={setFormTracked} saving={isLocked} age={age} isCivilMinor={isKnownMinor} showCpf={showCpf} cpfRequired={cpfRequired} guardianImmutable={guardianImmutable} />
            {!readOnly && athlete?.id && !athlete.userId && (
              <LinkAvulsoToPoolSection avulsoPlayerId={athlete.id} avulsoName={athlete.name} />
            )}
          </div>
          <div id="panel-dados-tecnicos" role="tabpanel" aria-labelledby="tab-dados-tecnicos" className={activeTab === 'tecnicos' ? 'block' : 'hidden'}>
            <EditAthleteTechnicalTab form={form} setForm={setFormTracked} rankings={rankings} age={age} saving={isLocked} onRankingToggle={(t) => { setIsDirty(true); toggleRankingEntry(t); }} onRankingFieldChange={(t, f, v) => { setIsDirty(true); updateRankingField(t, f, v); }} />
          </div>
        </div>
        <EditAthleteModalFooter saving={saving} canSave={Boolean(form.name.trim()) && !isMinorBlocked} readOnly={readOnly} saveLabel={copy.footerSaveLabel} onClose={dismiss.requestDismiss} onSave={saveEditedAthlete} />
      </Modal>
      <DiscardConfirmDialog open={dismiss.isConfirmOpen} onConfirm={dismiss.confirmDismiss} onCancel={dismiss.cancelDismiss} />
    </>
  );
}
