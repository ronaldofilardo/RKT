'use client';

import { Modal } from '@/components/ui/modal';
import { CadastrarMembroConfirmModal, type MemberType, type CadastroResult } from './cadastrar-membro-confirm-modal';
import { CadastrarMembroForm } from './cadastrar-membro-form';
import { CadastrarMembroLinkPrompt } from './cadastrar-membro-link-prompt';
import { useCadastrarMembroModal } from './use-cadastrar-membro-modal';

interface CadastrarMembroModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (result: CadastroResult) => void;
  initialType?: MemberType;
  fixedType?: MemberType;
}

export function CadastrarMembroModal({ open, onOpenChange, onSave, initialType = 'TREINADOR', fixedType }: CadastrarMembroModalProps) {
  const {
    submitting, error, fieldError, confirmResult, setConfirmResult,
    existingToLink, setExistingToLink, type, setType, formData, setFormData, submitMember,
  } = useCadastrarMembroModal(onSave, onOpenChange, initialType, fixedType);

  if (!open && !confirmResult) return null;

  return (
    <>
      <Modal
        open={open}
        onClose={() => onOpenChange(false)}
        title={type === 'TREINADOR' ? 'Novo Treinador' : 'Novo Atleta'}
        size="md"
      >
        {error && <div role="alert" className="mb-4 p-3 bg-telemetry-error/10 border border-telemetry-error/30 text-telemetry-error text-sm rounded-lg">{error}</div>}
        {existingToLink ? (
          <CadastrarMembroLinkPrompt
            name={existingToLink.name} type={type} submitting={submitting}
            accountKind={existingToLink.accountKind} guardianName={existingToLink.guardianName}
            message={existingToLink.message} canLink={existingToLink.canLink}
            onCancel={() => setExistingToLink(null)} onConfirm={() => submitMember(true)}
          />
        ) : (
          <CadastrarMembroForm
            type={type} fixedType={fixedType} setType={setType} formData={formData} setFormData={setFormData}
            submitting={submitting} fieldError={fieldError} onCancel={() => onOpenChange(false)} onSubmit={(e) => { e.preventDefault(); submitMember(false); }}
          />
        )}
      </Modal>
      <CadastrarMembroConfirmModal open={Boolean(confirmResult)} result={confirmResult} onClose={() => setConfirmResult(null)} />
    </>
  );
}
