'use client';

import React, { useState } from 'react';
import { Modal } from '@/components/ui/modal';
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
    <Modal open={isOpen} onClose={onClose} title={copy.title} subtitle={copy.subtitle} size="lg">
      <div className="space-y-5">
        <PlansSelectionView
          target={billing.target}
          selectedPlanId={effectiveSelectedPlanId}
          onSelectPlan={setSelectedPlanId}
          cycle={cycle}
          onCycleChange={setCycle}
          activeFeeDiscount={billing.activeFeeDiscount}
        />

        <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5 pt-4 border-t border-telemetry-border/10">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-semibold border border-telemetry-border/20 text-telemetry-text-muted hover:text-telemetry-text-primary hover:bg-telemetry-elevated transition-colors cursor-pointer"
          >
            {copy.cancelLabel}
          </button>
          <button
            type="button"
            onClick={() => onSubscribe(effectiveSelectedPlanId, cycle)}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-semibold bg-telemetry-blue hover:opacity-90 text-white shadow-sm transition-opacity cursor-pointer"
          >
            {copy.confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}
