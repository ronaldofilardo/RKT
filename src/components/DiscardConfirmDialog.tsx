'use client';

import { ConfirmAlertDialog } from './ConfirmAlertDialog';

interface DiscardConfirmDialogProps {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  zIndexClass?: string;
  portalContainer?: HTMLElement | null;
  description?: string;
}

/**
 * Diálogo padrão de confirmação ao tentar fechar um modal com entrada de dados
 * clicando fora dele ou pressionando Escape.
 */
export function DiscardConfirmDialog({
  open,
  onConfirm,
  onCancel,
  zIndexClass,
  portalContainer,
  description = 'Se você fechar agora, as informações preenchidas serão perdidas.',
}: DiscardConfirmDialogProps) {
  return (
    <ConfirmAlertDialog
      open={open}
      title="Descartar alterações?"
      description={description}
      confirmLabel="Descartar"
      cancelLabel="Continuar preenchendo"
      variant="danger"
      zIndexClass={zIndexClass}
      portalContainer={portalContainer}
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  );
}
