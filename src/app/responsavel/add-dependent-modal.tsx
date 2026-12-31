'use client';

import { useState } from 'react';
import { Modal } from '@/components/ui/modal';
import { DiscardConfirmDialog } from '@/components/DiscardConfirmDialog';
import { LinkCopyModal } from '@/app/gestor/link-copy-modal';
import { ConviteConsentBoxes } from './convite/[token]/convite-consent-boxes';
import { AddDependentFields } from './add-dependent-fields';
import { AddDependentAdultFields } from './add-dependent-adult-fields';
import { useAddDependentForm } from './use-add-dependent-form';

interface AddDependentModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (playerId: string) => void;
}

export function AddDependentModal({ open, onClose, onCreated }: AddDependentModalProps) {
  const form = useAddDependentForm(onCreated);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  if (!open && !form.createdLink) return null;

  const requestClose = () => {
    if (form.submitting) return;
    if (form.hasChanges) { setConfirmDiscard(true); return; }
    form.reset(); onClose();
  };

  if (form.createdLink) {
    return (
      <LinkCopyModal
        open title="Link de Primeiro Acesso (Beneficiário 18+)" recipientName={form.createdLink.recipientName}
        token={form.createdLink.token} expiresAt={form.createdLink.expiresAt}
        onOpenChange={(o) => { if (!o) { const id = form.createdLink!.playerId; form.setCreatedLink(null); onCreated(id); } }}
      />
    );
  }

  return (
    <>
      <Modal
        open={open} onClose={requestClose} closeOnEscape={!form.submitting && !confirmDiscard}
        closeOnBackdrop={!form.submitting} showCloseButton={!form.submitting}
        title="Adicionar Dependente / Beneficiário"
        subtitle="Menores (< 18) seguem tutela ECA Digital; maiores (18+) recebem link de acesso no Plano Família."
        size="lg"
      >
        <div className="space-y-4">
          {form.error && <div role="alert" className="p-3 bg-telemetry-error/10 border border-telemetry-error/30 text-telemetry-error text-xs rounded-lg">{form.error}</div>}
          <form method="post" onSubmit={form.submit} className="space-y-3">
            <AddDependentFields
              minorName={form.minorName} setMinorName={form.setMinorName}
              minorBirthDate={form.minorBirthDate} setMinorBirthDate={form.setMinorBirthDate}
              minorCpf={form.minorCpf} setMinorCpf={form.setMinorCpf}
              relationship={form.relationship} setRelationship={form.setRelationship}
              isAdult={form.isAdultDate}
            />
            {form.isAdultDate ? (
              <AddDependentAdultFields adultEmail={form.adultEmail} setAdultEmail={form.setAdultEmail} />
            ) : (
              <ConviteConsentBoxes
                dataConsent={form.dataConsent} setDataConsent={form.setDataConsent}
                broadcastConsent={form.broadcastConsent} setBroadcastConsent={form.setBroadcastConsent}
                statsConsent={form.statsConsent} setStatsConsent={form.setStatsConsent}
                declaration={form.declaration} setDeclaration={form.setDeclaration}
              />
            )}
            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
              <button type="button" onClick={requestClose} disabled={form.submitting} className="w-full sm:w-auto min-h-[44px] px-4 py-2 rounded-xl border border-telemetry-border/30 text-xs text-telemetry-text-muted hover:text-telemetry-text-primary">Cancelar</button>
              <button type="submit" disabled={form.submitting || !form.canSubmit} aria-busy={form.submitting} className="w-full sm:w-auto min-h-[44px] px-4 py-2 rounded-xl bg-telemetry-blue hover:opacity-90 text-white text-xs font-semibold disabled:opacity-50">
                {form.submitting ? 'Salvando...' : form.isAdultDate ? 'Cadastrar e Gerar Link' : 'Salvar Dependente'}
              </button>
            </div>
          </form>
        </div>
      </Modal>
      <DiscardConfirmDialog
        open={confirmDiscard} zIndexClass="z-[60]"
        onCancel={() => setConfirmDiscard(false)}
        onConfirm={() => { setConfirmDiscard(false); form.reset(); onClose(); }}
      />
    </>
  );
}
