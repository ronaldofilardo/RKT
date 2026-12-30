'use client';

import React, { useState } from 'react';
import { Modal } from '@/components/ui/modal';
import type { BillingAccountState, PlanTier, BillingCycle } from '@/types/billing';
import { PlansSelectionView } from './plans-selection-view';
import { resolveSelectedPlanId } from '@/core/billing/plan-recommendation.logic';
import { POST_TRIAL_SUMMARY_SHORT, TRIAL_RULE_SHORT } from './trial-copy.constants';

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
    <Modal
      open={isOpen}
      onClose={onProceedLastFree}
      showCloseButton={false}
      closeOnBackdrop={false}
      closeOnEscape={false}
      size="lg"
      title="Atenção: Este é o seu último acesso com anotação livre"
    >
      <div className="space-y-5">
        <p className="text-xs text-telemetry-text-secondary -mt-2 border-b border-telemetry-border/10 pb-4">
          Período de teste: <strong>{TRIAL_RULE_SHORT}</strong>. {POST_TRIAL_SUMMARY_SHORT}
        </p>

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
            onClick={onProceedLastFree}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-semibold border border-telemetry-border/20 text-telemetry-text-muted hover:text-telemetry-text-primary hover:bg-telemetry-elevated transition-colors cursor-pointer"
          >
            Utilizar meu último acesso gratuito agora
          </button>
          <button
            type="button"
            onClick={() => onSubscribe(effectiveSelectedPlanId, cycle)}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-semibold bg-telemetry-blue hover:opacity-90 text-white shadow-sm transition-opacity cursor-pointer"
          >
            Assinar Plano Escolhido
          </button>
        </div>
      </div>
    </Modal>
  );
}
