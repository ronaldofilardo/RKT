'use client';

import React, { useState } from 'react';
import type { BillingAccountState, PlanTier, BillingCycle } from '@/types/billing';
import { PlansSelectionView } from './plans-selection-view';
import { resolveSelectedPlanId } from '@/core/billing/plan-recommendation.logic';

interface LastFreeAccessModalProps {
  isOpen: boolean;
  billing: BillingAccountState | null;
  onProceedLastFree: () => void;
  onSubscribe: (planId: PlanTier, cycle: BillingCycle) => void;
}

export function LastFreeAccessModal({
  isOpen,
  billing,
  onProceedLastFree,
  onSubscribe,
}: LastFreeAccessModalProps) {
  const [selectedPlanId, setSelectedPlanId] = useState<PlanTier | null>(null);
  const [cycle, setCycle] = useState<BillingCycle>('MONTHLY');

  if (!isOpen || !billing) return null;

  const effectiveSelectedPlanId = resolveSelectedPlanId(billing.target, selectedPlanId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-xl bg-telemetry-surface border border-telemetry-border rounded-xl shadow-2xl p-5 space-y-4">
        <div className="flex items-start gap-3 border-b border-telemetry-border pb-3">
          <span className="text-2xl" aria-hidden="true">⚠️</span>
          <div>
            <h2 className="text-base font-semibold text-telemetry-text-primary">
              Atenção: Este é o seu último acesso com anotação livre
            </h2>
            <p className="text-xs text-telemetry-text-secondary mt-0.5">
              Após esta última partida livre, sua conta entra em <strong>modo consulta por 30 dias</strong> (com exportação gratuita e avisos em D+0, D+15, D+23 e D+29). Sem assinatura, de D+30 a D+60 fica em carência fria e depois os dados civis são anonimizados com descarte de áudios.
            </p>
          </div>
        </div>

        <PlansSelectionView
          target={billing.target}
          selectedPlanId={effectiveSelectedPlanId}
          onSelectPlan={setSelectedPlanId}
          cycle={cycle}
          onCycleChange={setCycle}
        />

        <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-2 pt-2 border-t border-telemetry-border">
          <button
            type="button"
            onClick={onProceedLastFree}
            className="w-full sm:w-auto px-4 py-2 rounded text-xs font-medium border border-telemetry-border text-telemetry-text-secondary hover:text-telemetry-text-primary hover:bg-telemetry-base transition-colors"
          >
            Utilizar meu último acesso gratuito agora
          </button>
          <button
            type="button"
            onClick={() => onSubscribe(effectiveSelectedPlanId, cycle)}
            className="w-full sm:w-auto px-4 py-2 rounded text-xs font-medium bg-telemetry-blue hover:bg-telemetry-blue/80 text-white transition-colors"
          >
            Assinar Plano Escolhido
          </button>
        </div>
      </div>
    </div>
  );
}
