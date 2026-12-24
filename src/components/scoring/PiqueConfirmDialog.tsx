'use client';

import { ConfirmAlertDialog } from '@/components/ConfirmAlertDialog';

interface PiqueConfirmDialogProps {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  portalContainer?: HTMLElement | null;
}

/**
 * Aviso exibido antes de ativar o modo "Quique da bola" em /scoring e no demo,
 * informando que os checkboxes de Detalhes do ACE e da Falta (DF) ficam
 * temporariamente desativados até o Quique ser desligado.
 */
export function PiqueConfirmDialog({
  open,
  onConfirm,
  onCancel,
  portalContainer,
}: PiqueConfirmDialogProps) {
  return (
    <ConfirmAlertDialog
      open={open}
      title="Ativar Quique da bola?"
      description="Ao ativar o Quique da bola, os checkboxes de Detalhes do ACE e Detalhes da Falta (DF) ficam temporariamente desativados. Ao desativar o Quique, eles voltam ao estado anterior."
      confirmLabel="Ativar Quique"
      cancelLabel="Cancelar"
      zIndexClass="z-[2200]"
      portalContainer={portalContainer}
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  );
}
