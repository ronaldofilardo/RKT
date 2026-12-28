'use client';

import { useEffect, useRef } from 'react';
import { trapFocusWithin } from './confirm-alert-dialog.logic';
import { isTopModal, popOpenModal, pushOpenModal } from './ui/modal-scroll-lock.logic';

interface UseConfirmAlertDialogOptions {
  open: boolean;
  loading: boolean;
  onCancel: () => void;
}

/** Gerencia foco inicial síncrono em Cancelar, retorno de foco, pilha LIFO, Escape global e focus trap. */
export function useConfirmAlertDialog({ open, loading, onCancel }: UseConfirmAlertDialogOptions) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const loadingRef = useRef(loading);
  const onCancelRef = useRef(onCancel);
  const modalIdRef = useRef<symbol>(Symbol('confirm-alert-dialog'));

  loadingRef.current = loading;
  onCancelRef.current = onCancel;

  useEffect(() => {
    if (!open) return;
    const modalId = modalIdRef.current;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    pushOpenModal(modalId);
    cancelRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isTopModal(modalId)) return;
      if (e.key === 'Escape') {
        e.stopPropagation();
        e.stopImmediatePropagation();
        if (!loadingRef.current) onCancelRef.current();
        return;
      }
      trapFocusWithin(e, dialogRef);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      popOpenModal(modalId);
      previouslyFocused?.focus?.();
    };
  }, [open]);

  return { dialogRef, cancelRef };
}
