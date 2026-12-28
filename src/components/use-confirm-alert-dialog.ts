'use client';

import { useEffect, useRef } from 'react';
import { trapFocusWithin } from './confirm-alert-dialog.logic';

interface UseConfirmAlertDialogOptions {
  open: boolean;
  loading: boolean;
  onCancel: () => void;
}

/** Gerencia foco inicial síncrono em Cancelar, retorno de foco, Escape global e focus trap. */
export function useConfirmAlertDialog({ open, loading, onCancel }: UseConfirmAlertDialogOptions) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const loadingRef = useRef(loading);
  const onCancelRef = useRef(onCancel);

  loadingRef.current = loading;
  onCancelRef.current = onCancel;

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    cancelRef.current?.focus();
    return () => {
      previouslyFocused?.focus?.();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        e.stopImmediatePropagation();
        if (!loadingRef.current) onCancelRef.current();
        return;
      }
      trapFocusWithin(e, dialogRef);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open]);

  return { dialogRef, cancelRef };
}
