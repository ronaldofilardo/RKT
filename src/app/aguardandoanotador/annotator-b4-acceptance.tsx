'use client';

import { LegalAcceptanceModal } from '@/app/components/LegalAcceptanceModal';
import { useLegalGate } from '@/app/components/use-legal-gate';

/** Guard de aceite do Termo B.4 (Anotador) antes de liberar o painel do anotador. */
export function AnnotatorB4Acceptance() {
  const { needsAcceptance, markAccepted } = useLegalGate('B4_ANOTADOR_v1');

  if (!needsAcceptance) return null;
  return <LegalAcceptanceModal documentKey="B4_ANOTADOR_v1" onAccepted={markAccepted} />;
}
