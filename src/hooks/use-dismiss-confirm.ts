'use client';

import { useCallback, useState } from 'react';

interface UseDismissConfirmOptions {
  onClose: () => void;
  isBusy?: boolean;
  enabled?: boolean;
}

export interface UseDismissConfirmResult {
  isConfirmOpen: boolean;
  requestDismiss: () => void;
  cancelDismiss: () => void;
  confirmDismiss: () => void;
}

/**
 * Controla a confirmação antes de descartar um modal com entrada de dados
 * ao clicar fora (backdrop) ou pressionar Escape.
 */
export function useDismissConfirm({
  onClose,
  isBusy = false,
  enabled = true,
}: UseDismissConfirmOptions): UseDismissConfirmResult {
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  const requestDismiss = useCallback(() => {
    if (isBusy) return;
    if (!enabled) {
      onClose();
      return;
    }
    setIsConfirmOpen(true);
  }, [isBusy, enabled, onClose]);

  const cancelDismiss = useCallback(() => {
    setIsConfirmOpen(false);
  }, []);

  const confirmDismiss = useCallback(() => {
    setIsConfirmOpen(false);
    onClose();
  }, [onClose]);

  return { isConfirmOpen, requestDismiss, cancelDismiss, confirmDismiss };
}
