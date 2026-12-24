'use client';

import { useCallback, useState } from 'react';

interface UsePiqueToggleOptions {
  onEnable?: () => void;
  onDisable?: () => void;
}

/**
 * Toggle "Pique/Quique" no footer (D3/D4): ao tentar ativar, abre confirmação;
 * ao desativar, desliga direto e dispara `onDisable` para restaurar checkboxes ACE/DF.
 */
export function usePiqueToggle(options?: UsePiqueToggleOptions) {
  const [piqueEnabled, setPiqueEnabled] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  const onPiqueToggle = useCallback(() => {
    if (piqueEnabled) {
      setPiqueEnabled(false);
      options?.onDisable?.();
      return;
    }
    setIsConfirmOpen(true);
  }, [piqueEnabled, options]);

  const confirmEnable = useCallback(() => {
    setIsConfirmOpen(false);
    setPiqueEnabled(true);
    options?.onEnable?.();
  }, [options]);

  const cancelEnable = useCallback(() => setIsConfirmOpen(false), []);

  return { piqueEnabled, isConfirmOpen, onPiqueToggle, confirmEnable, cancelEnable };
}

export type PiqueToggle = ReturnType<typeof usePiqueToggle>;
