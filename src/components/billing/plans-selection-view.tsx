'use client';

import React, { useEffect, useState } from 'react';
import type { PlanDefinition, BillingTarget, PlanTier, BillingCycle, ActiveFeeDiscountInfo } from '@/types/billing';
import { BILLING_PLANS } from '@/core/billing/billing-plans';
import { getRecommendedPlanIdForTarget } from '@/core/billing/plan-recommendation.logic';
import { PlanCardItem } from './plan-card-item';
import { fetchBillingPlansCatalog } from './billing.api';

interface PlansSelectionViewProps {
  target: BillingTarget | null;
  selectedPlanId: PlanTier | null;
  onSelectPlan: (id: PlanTier) => void;
  cycle: BillingCycle;
  onCycleChange: (cycle: BillingCycle) => void;
  activeFeeDiscount?: ActiveFeeDiscountInfo | null;
}

export function PlansSelectionView({
  target, selectedPlanId, onSelectPlan, cycle, onCycleChange, activeFeeDiscount,
}: PlansSelectionViewProps) {
  const [catalog, setCatalog] = useState<PlanDefinition[]>(BILLING_PLANS);
  const [catalogWarning, setCatalogWarning] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void fetchBillingPlansCatalog()
      .then((items) => {
        if (!active) return;
        if (items.length > 0) {
          setCatalog(items);
          setCatalogWarning(null);
        } else {
          setCatalogWarning('Não foi possível confirmar os preços atualizados. Recarregue antes de assinar.');
        }
      })
      .catch(() => {
        if (active) setCatalogWarning('Falha ao carregar catálogo atualizado. Os valores exibidos podem estar desatualizados.');
      });
    return () => { active = false; };
  }, []);

  const plans = target ? catalog.filter((p) => p.target === target) : catalog;
  const recommendedPlanId = getRecommendedPlanIdForTarget(target, plans);

  return (
    <div className="space-y-4">
      <div className="flex justify-center">
        <div role="group" aria-label="Ciclo de cobrança" className="inline-flex items-center gap-1 p-1 rounded-full bg-telemetry-elevated border border-telemetry-border/15">
          <button
            type="button"
            onClick={() => onCycleChange('MONTHLY')}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              cycle === 'MONTHLY'
                ? 'bg-telemetry-blue text-white shadow-sm'
                : 'text-telemetry-text-muted hover:text-telemetry-text-primary'
            }`}
          >
            Mensal
          </button>
          <button
            type="button"
            onClick={() => onCycleChange('YEARLY')}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
              cycle === 'YEARLY'
                ? 'bg-telemetry-blue text-white shadow-sm'
                : 'text-telemetry-text-muted hover:text-telemetry-text-primary'
            }`}
          >
            <span>Anual</span>
            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-telemetry-volt text-telemetry-base">
              Pague 10, leve 12
            </span>
          </button>
        </div>
      </div>

      {catalogWarning && (
        <p className="text-xs text-telemetry-alert text-center bg-telemetry-alert/10 border border-telemetry-alert/30 rounded-lg px-3 py-1.5">
          {catalogWarning}
        </p>
      )}
      <div className={`grid gap-3 max-h-80 overflow-y-auto pr-1 ${plans.length > 1 ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'}`}>
        {plans.map((plan) => (
          <PlanCardItem
            key={plan.id}
            plan={plan}
            cycle={cycle}
            isSelected={selectedPlanId === plan.id}
            isRecommended={recommendedPlanId === plan.id}
            activeFeeDiscount={activeFeeDiscount}
            onSelect={onSelectPlan}
          />
        ))}
      </div>
    </div>
  );
}
