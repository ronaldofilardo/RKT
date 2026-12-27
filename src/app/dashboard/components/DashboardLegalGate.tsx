'use client';

import { LegalAcceptanceModal } from '@/app/components/LegalAcceptanceModal';
import { useLegalGate } from '@/app/components/use-legal-gate';
import { Layer1TermsGate } from '@/components/legal/layer1-terms-gate';
import type { LegalDocumentKey } from '@/core/legal/legal-documents';
import type { BillingTarget } from '@/types/billing';

interface DashboardLegalGateProps {
  activeArea: string | null;
  billingTarget: BillingTarget | null;
}

function resolveDashboardDocumentKey(
  activeArea: string | null,
  billingTarget: BillingTarget | null,
): LegalDocumentKey | null {
  if (activeArea === 'TREINADOR_AVULSO' || billingTarget === 'TREINADOR_PARTICULAR') {
    return 'B1_TREINADOR_v1';
  }
  if (activeArea === 'ATLETA' && billingTarget === 'ATLETA_INDEPENDENTE') {
    return 'B2_ATLETA_v1';
  }
  if (activeArea === 'ANOTADOR') {
    return 'B4_ANOTADOR_v1';
  }
  return null;
}

/** Exibe o modal de aceite B.1, B.2 ou B.4 no Dashboard conforme o perfil ativo sem vínculo a CT. */
export function DashboardLegalGate({ activeArea, billingTarget }: DashboardLegalGateProps) {
  const documentKey = resolveDashboardDocumentKey(activeArea, billingTarget);
  const { needsAcceptance, markAccepted } = useLegalGate(documentKey);

  return (
    <>
      <Layer1TermsGate />
      {documentKey && needsAcceptance && (
        <LegalAcceptanceModal documentKey={documentKey} onAccepted={markAccepted} />
      )}
    </>
  );
}
