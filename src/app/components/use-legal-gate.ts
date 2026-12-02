'use client';

import { useEffect, useState } from 'react';
import type { LegalDocumentKey } from '@/core/legal/legal-documents';

/** Consulta se o usuário já aceitou um instrumento jurídico e controla exibição do modal. */
export function useLegalGate(documentKey: LegalDocumentKey | null) {
  const [needsAcceptance, setNeedsAcceptance] = useState(false);

  useEffect(() => {
    if (!documentKey) {
      setNeedsAcceptance(false);
      return;
    }

    let active = true;
    fetch(`/api/legal/accept?documentKey=${encodeURIComponent(documentKey)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (active && d && d.accepted === false) {
          setNeedsAcceptance(true);
        }
      })
      .catch(() => {});

    return () => { active = false; };
  }, [documentKey]);

  return {
    needsAcceptance,
    markAccepted: () => setNeedsAcceptance(false),
  };
}
