'use client';

import { useId } from 'react';
import { createPortal } from 'react-dom';
import { resolveConfirmClasses } from './confirm-alert-dialog.logic';
import { ConfirmAlertDialogContent } from './confirm-alert-dialog.content';
import { useConfirmAlertDialog } from './use-confirm-alert-dialog';

export interface ConfirmAlertDialogProps {
  open: boolean;
  title: string;
  description?: React.ReactNode;
  error?: string | null;
  confirmLabel?: string;
  cancelLabel?: string;
  /** "danger" pinta o botão de confirmação de vermelho (ações destrutivas). */
  variant?: 'default' | 'danger';
  /** Enquanto true, desabilita os botões e mostra `loadingLabel` no confirmar. */
  loading?: boolean;
  loadingLabel?: string;
  zIndexClass?: string;
  portalContainer?: HTMLElement | null;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Substitui o `window.confirm()` nativo por um diálogo integrado ao tema
 * (role="alertdialog"), conforme WAI-ARIA:
 *  - foco inicial no botão CANCELAR (ação segura);
 *  - Escape cancela (no document); Tab/Shift+Tab ficam presos dentro do diálogo;
 *  - clicar no fundo NÃO fecha (o usuário precisa decidir explicitamente);
 *  - ao fechar, o foco volta para o elemento que o abriu.
 */
export function ConfirmAlertDialog({
  open,
  title,
  description,
  error,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  variant = 'default',
  loading = false,
  loadingLabel,
  zIndexClass = 'z-[var(--z-confirm)]',
  portalContainer,
  onConfirm,
  onCancel,
}: ConfirmAlertDialogProps) {
  const titleId = useId();
  const descriptionId = useId();
  const { dialogRef, cancelRef } = useConfirmAlertDialog({ open, loading, onCancel });

  if (!open || typeof document === 'undefined') return null;

  const target = portalContainer ?? document.body;
  const posClass = portalContainer ? 'absolute inset-0' : 'fixed inset-0';

  return createPortal(
    <div className={`${posClass} ${zIndexClass} flex items-center justify-center px-4`} data-testid="confirm-alert-dialog-overlay">
      <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" aria-hidden="true" />
      <ConfirmAlertDialogContent
        dialogRef={dialogRef}
        titleId={titleId}
        descriptionId={descriptionId}
        title={title}
        description={description}
        error={error}
        cancelRef={cancelRef}
        cancelLabel={cancelLabel}
        confirmLabel={confirmLabel}
        confirmClasses={resolveConfirmClasses(variant)}
        loading={loading}
        loadingLabel={loadingLabel}
        onConfirm={onConfirm}
        onCancel={onCancel}
      />
    </div>,
    target,
  );
}
