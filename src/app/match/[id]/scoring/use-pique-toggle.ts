'use client';

import { useState } from 'react';

/**
 * Toggle "Pique" no footer (D3/D4): botão liga/desliga, estado de sessão —
 * persiste entre pontos (como aceDetails/dfDetails), sem localStorage.
 */
export function usePiqueToggle() {
  const [piqueEnabled, setPiqueEnabled] = useState(false);
  return {
    piqueEnabled,
    onPiqueToggle: () => setPiqueEnabled((v) => !v),
  };
}

export type PiqueToggle = ReturnType<typeof usePiqueToggle>;
