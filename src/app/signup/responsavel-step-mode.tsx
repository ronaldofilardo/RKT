'use client';

import { useEffect, useState } from 'react';
import type { PlanDefinition } from '@/types/billing';
import { GUARDIAN_BILLING_PLANS } from '@/core/billing/billing-plans-guardian';
import { GuardianModeCards } from '@/components/guardian/guardian-mode-cards';
import type { ResponsavelAccessMode } from './responsavel-onboarding-logic';
import { fetchBillingPlansCatalog } from '@/components/billing/billing.api';

interface ResponsavelStepModeProps {
  accessMode: ResponsavelAccessMode;
  onSelect: (mode: ResponsavelAccessMode) => void;
  onNext: () => void;
}

/** Etapa 1 do modal: escolha obrigatória entre Conta Básica, Responsável Pro e Família. */
export function ResponsavelStepMode({ accessMode, onSelect, onNext }: ResponsavelStepModeProps) {
  const [plans, setPlans] = useState<PlanDefinition[]>(GUARDIAN_BILLING_PLANS);

  useEffect(() => {
    let active = true;
    void fetchBillingPlansCatalog()
      .then((items) => {
        const filtered = items.filter((p) => p.target === 'RESPONSAVEL' && p.isActive !== false);
        if (active && filtered.length > 0) setPlans(filtered);
      })
      .catch(() => null);
    return () => { active = false; };
  }, []);

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-telemetry-text-primary">Como você quer acompanhar o menor?</h3>
        <p className="text-xs text-telemetry-text-muted mt-1">
          Você poderá ajustar seu modo ou assinar um plano depois, no painel do responsável.
        </p>
      </div>
      <GuardianModeCards
        value={accessMode}
        onChange={onSelect}
        plans={plans}
        name="responsavel-access-mode"
      />
      <button
        type="button"
        onClick={onNext}
        className="w-full bg-telemetry-blue hover:bg-telemetry-blue-light text-white font-semibold py-2.5 rounded-lg text-sm shadow-sm transition-colors cursor-pointer"
      >
        Continuar
      </button>
    </div>
  );
}
