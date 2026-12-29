'use client';

import type { useClubeGestorActions } from './use-clube-gestor-actions';
import { EditarGestorModal } from './editar-gestor-modal';
import { LinkCopyModal } from '@/app/gestor/link-copy-modal';
import { ConfirmAlertDialog } from '@/components/ConfirmAlertDialog';

type GestorActionsState = ReturnType<typeof useClubeGestorActions>;

interface ClubeGestorModalsProps {
  actions: GestorActionsState;
  onEditUser: (userId: string, data: any) => Promise<void>;
}

export function ClubeGestorModals({ actions, onEditUser }: ClubeGestorModalsProps) {
  const {
    editingUser, setEditingUser,
    linkData, setLinkData,
    revokeTarget, setRevokeTarget, revoking, confirmRevokeSessions,
  } = actions;

  return (
    <>
      {editingUser && (
        <EditarGestorModal
          open={Boolean(editingUser)}
          onOpenChange={(op) => !op && setEditingUser(null)}
          user={editingUser}
          onSave={async (d) => { await onEditUser(editingUser.id, d); }}
        />
      )}
      <LinkCopyModal
        open={linkData.open}
        onOpenChange={(op) => !op && setLinkData((prev) => ({ ...prev, open: false }))}
        title="Link de Redefinição de Senha"
        recipientName={linkData.name}
        token={linkData.token}
        expiresAt={linkData.expiresAt}
      />
      <ConfirmAlertDialog
        open={Boolean(revokeTarget)}
        title="Revogar sessões ativas"
        description={revokeTarget ? `Deseja derrubar todas as sessões ativas de ${revokeTarget.name}?` : undefined}
        confirmLabel="Revogar sessões"
        variant="danger"
        loading={revoking}
        loadingLabel="Revogando..."
        onConfirm={() => void confirmRevokeSessions()}
        onCancel={() => !revoking && setRevokeTarget(null)}
      />
    </>
  );
}
