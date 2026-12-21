'use client';

import React, { useState } from 'react';
import type { BillingAccountState, PlanTier, BillingCycle } from '@/types/billing';
import { PlansSelectionView } from './plans-selection-view';
import { resolveSelectedPlanId } from '@/core/billing/plan-recommendation.logic';
import { resolvePaywallModalCopy } from './paywall-modal-copy.logic';

interface PaywallModalProps {
  isOpen: boolean;
  billing: BillingAccountState | null;
  onClose: () => void;
  onSubscribe: (planId: PlanTier, cycle: BillingCycle) => void;
}

export function PaywallModal({
  isOpen,
  billing,
  onClose,
  onSubscribe,
}: PaywallModalProps) {
  const [selectedPlanId, setSelectedPlanId] = useState<PlanTier | null>(null);
  const [cycle, setCycle] = useState<BillingCycle>('MONTHLY');

  if (!isOpen || !billing) return null;

  const effectiveSelectedPlanId = resolveSelectedPlanId(billing.target, selectedPlanId);
  const copy = resolvePaywallModalCopy(billing.status);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-xl bg-telemetry-surface border border-telemetry-border rounded-xl shadow-2xl p-5 space-y-4">
        <div className="flex items-start justify-between border-b border-telemetry-border pb-3">
          <div>
            <h2 className="text-base font-semibold text-telemetry-text-primary">
              {copy.title}
            </h2>
            <p className="text-xs text-telemetry-text-secondary mt-0.5">
              {copy.subtitle}
            </p>
          </div>
          <button
            type="button"
            aria-label="Fechar"
            onClick={onClose}
            className="text-telemetry-text-secondary hover:text-telemetry-text-primary text-sm p-1"
          >
            ✕
          </button>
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
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2 rounded text-xs font-medium border border-telemetry-border text-telemetry-text-secondary hover:text-telemetry-text-primary hover:bg-telemetry-base transition-colors"
          >
            {copy.cancelLabel}
          </button>
          <button
            type="button"
            onClick={() => onSubscribe(effectiveSelectedPlanId, cycle)}
            className="w-full sm:w-auto px-4 py-2 rounded text-xs font-medium bg-telemetry-blue hover:bg-telemetry-blue/80 text-white transition-colors"
          >
            {copy.confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
