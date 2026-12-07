'use client';

import type { CoachItem } from './types';
import { EditarTreinadorModal } from './editar-treinador-modal';
import { LinkCopyModal } from './link-copy-modal';
import { ConfirmAlertDialog } from '@/components/ConfirmAlertDialog';

interface CoachesTableModalsProps {
  editing: CoachItem | null;
  onCloseEdit: () => void;
  onSaveEdit: (data: { name: string; cpf: string; birthDate: string; email: string }) => void | Promise<void>;
  linkData: { open: boolean; name: string; token: string; expiresAt?: string };
  onCloseLink: () => void;
  coachToDelete: CoachItem | null;
  deleting: boolean;
  onConfirmDelete: () => void;
  onCancelDelete: () => void;
}

export function CoachesTableModals({
  editing, onCloseEdit, onSaveEdit, linkData, onCloseLink,
  coachToDelete, deleting, onConfirmDelete, onCancelDelete,
}: CoachesTableModalsProps) {
  return (
    <>
      {editing && (
        <EditarTreinadorModal
          open={Boolean(editing)}
          onOpenChange={(op) => !op && onCloseEdit()}
          treinador={{ id: editing.user.id, name: editing.user.name, cpf: editing.user.cpf, email: editing.user.email, birthDate: '' }}
          onSave={onSaveEdit}
        />
      )}
      <LinkCopyModal
        open={linkData.open}
        onOpenChange={(op) => !op && onCloseLink()}
        title="Link de Redefinição de Senha"
        recipientName={linkData.name}
        token={linkData.token}
        expiresAt={linkData.expiresAt}
      />
      <ConfirmAlertDialog
        open={Boolean(coachToDelete)}
        title="Excluir treinador do clube?"
        description={
          coachToDelete
            ? `Remover "${coachToDelete.user.name}" do acesso ativo ao clube? As partidas, anotações e dados do clube permanecem salvos.`
            : ''
        }
        confirmLabel="Excluir"
        variant="danger"
        loading={deleting}
        onConfirm={onConfirmDelete}
        onCancel={onCancelDelete}
      />
    </>
  );
}
