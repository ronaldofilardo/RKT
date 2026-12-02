'use client';

import { LegalAcceptanceModal } from '@/app/components/LegalAcceptanceModal';
import { useLegalGate } from '@/app/components/use-legal-gate';

/** Guard de aceite do Termo B.3 (Responsável por Atleta Menor) no painel do responsável. */
export function ResponsavelB3Acceptance() {
  const { needsAcceptance, markAccepted } = useLegalGate('B3_RESPONSAVEL_v1');

  if (!needsAcceptance) return null;
  return <LegalAcceptanceModal documentKey="B3_RESPONSAVEL_v1" onAccepted={markAccepted} />;
}
