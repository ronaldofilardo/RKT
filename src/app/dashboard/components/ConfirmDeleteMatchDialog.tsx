'use client';

import { ConfirmAlertDialog } from '@/components/ConfirmAlertDialog';

interface ConfirmDeleteMatchDialogProps {
  onCancel: () => void;
  onConfirm: () => void;
  title?: string;
  description?: string;
  confirmLabel?: string;
  loading?: boolean;
  error?: string | null;
}

/** Diálogo modal de confirmação de exclusão/arquivamento de partida. */
export function ConfirmDeleteMatchDialog({
  onCancel,
  onConfirm,
  title = 'Excluir partida?',
  description = 'Esta ação não pode ser desfeita.',
  confirmLabel = 'Excluir',
  loading = false,
  error = null,
}: ConfirmDeleteMatchDialogProps) {
  return (
    <ConfirmAlertDialog
      open
      title={title}
      description={description}
      error={error}
      confirmLabel={confirmLabel}
      cancelLabel="Cancelar"
      variant="danger"
      loading={loading}
      loadingLabel="Excluindo..."
      zIndexClass="z-50"
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  );
}
