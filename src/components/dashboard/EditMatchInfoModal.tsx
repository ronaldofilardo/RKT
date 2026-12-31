'use client';

import { useState } from 'react';
import { Modal } from '@/components/ui/modal';
import type { DashboardMatchPayload } from './match-card-types';
import { buildUpdateInfoPayload, initialFormValues, type EditMatchInfoFormValues } from './edit-match-info-submission';
import { DateTimeSection, DetailsSection, FormFooter, TournamentSection } from './edit-match-info-sections';
import { CourtSection, WeatherSection } from './edit-match-info-grid-sections';
import { MatchInfoDates } from './match-info-dates';
import { useToast } from '@/components/Toast';
import { DiscardConfirmDialog } from '@/components/DiscardConfirmDialog';
import { useDismissConfirm } from '@/hooks/use-dismiss-confirm';
import { matchesClient } from '@/services/matchesClient';

interface EditMatchInfoModalProps {
  match: DashboardMatchPayload;
  onClose: () => void;
  onSuccess: () => void;
}

export function EditMatchInfoModal({ match, onClose, onSuccess }: EditMatchInfoModalProps) {
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const [values, setValues] = useState<EditMatchInfoFormValues>(() => initialFormValues(match));
  const [initialSnapshot] = useState(() => JSON.stringify(initialFormValues(match)));
  const isDirty = JSON.stringify(values) !== initialSnapshot;
  const dismiss = useDismissConfirm({ onClose, isBusy: saving, enabled: isDirty });

  const updateFieldValue = <K extends keyof EditMatchInfoFormValues>(
    key: K,
    value: EditMatchInfoFormValues[K],
  ) => setValues((prev) => ({ ...prev, [key]: value }));

  const submitMatchInfoForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await matchesClient.updateMatchInfo(match.id, buildUpdateInfoPayload(values, match.version));
      toast({ type: 'success', message: 'Informações da partida atualizadas com sucesso!' });
      onSuccess();
      onClose();
    } catch (error) {
      toast({
        type: 'error',
        message: (error instanceof Error ? error.message : undefined) || 'Falha ao salvar alterações da partida',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Modal
        open
        onClose={dismiss.requestDismiss}
        size="lg"
        showCloseButton={false}
        ariaLabelledBy="edit-match-info-title"
        closeOnBackdrop={!saving}
        closeOnEscape={!saving && !dismiss.isConfirmOpen}
        panelClassName="overflow-hidden flex flex-col"
      >
        <div className="px-6 py-4 border-b border-telemetry-border/15 flex items-center justify-between bg-telemetry-elevated">
          <div>
            <h2 id="edit-match-info-title" className="text-base font-bold text-telemetry-text-primary">
              Editar Informações da Partida
            </h2>
            <p className="text-xs text-telemetry-text-muted mt-0.5">
              {match.player1.name} vs {match.player2.name}
            </p>
          </div>
          <button type="button" onClick={dismiss.requestDismiss} className="text-telemetry-text-muted hover:text-telemetry-text-primary p-1 rounded-lg hover:bg-telemetry-card/60 transition-colors cursor-pointer" aria-label="Fechar">
            ✕
          </button>
        </div>

        <form method="post" onSubmit={submitMatchInfoForm} className="p-6 overflow-y-auto space-y-4 scrollbar-thin">
          <DateTimeSection values={values} onChange={updateFieldValue} />
          <MatchInfoDates match={match} />
          <TournamentSection values={values} onChange={updateFieldValue} />
          <CourtSection values={values} onChange={updateFieldValue} />
          <WeatherSection values={values} onChange={updateFieldValue} />
          <DetailsSection values={values} onChange={updateFieldValue} />
          <FormFooter saving={saving} onClose={dismiss.requestDismiss} />
        </form>
      </Modal>
      <DiscardConfirmDialog open={dismiss.isConfirmOpen} onConfirm={dismiss.confirmDismiss} onCancel={dismiss.cancelDismiss} />
    </>
  );
}
