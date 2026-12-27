'use client';

import { LegalAcceptanceModal } from '@/app/components/LegalAcceptanceModal';
import { useLegalGate } from '@/app/components/use-legal-gate';
import { Layer1TermsGate } from '@/components/legal/layer1-terms-gate';

/** Guard de aceite de Camada 1 (TERMOS/PRIVACIDADE) e B.3 no painel do responsável. */
export function ResponsavelB3Acceptance() {
  const { needsAcceptance, markAccepted } = useLegalGate('B3_RESPONSAVEL_v1');

  return (
    <>
      <Layer1TermsGate />
      {needsAcceptance && <LegalAcceptanceModal documentKey="B3_RESPONSAVEL_v1" onAccepted={markAccepted} />}
    </>
  );
}
