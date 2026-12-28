'use client';

import React, { useState } from 'react';
import type { PlanDefinition, BillingCycle } from '@/types/billing';
import { buildPlanFranchiseLines, resolvePlanTooltip } from '@/core/billing/plan-franchise.logic';

interface PlanCardItemProps {
  plan: PlanDefinition;
  cycle: BillingCycle;
  isSelected: boolean;
  isRecommended?: boolean;
  onSelect: (planId: PlanDefinition['id']) => void;
}

export function PlanCardItem({
  plan,
  cycle,
  isSelected,
  isRecommended = false,
  onSelect,
}: PlanCardItemProps) {
  const [showTooltip, setShowTooltip] = useState(false);
  const price = cycle === 'MONTHLY' ? plan.monthlyPrice : plan.yearlyPrice;
  const periodLabel = cycle === 'MONTHLY' ? '/mês' : '/ano (pague 10, leve 12)';
  const lines = buildPlanFranchiseLines(plan);
  const tooltipText = resolvePlanTooltip(plan);

  return (
    <label
      className={`relative p-4 rounded-xl border transition-colors cursor-pointer flex flex-col justify-between ${
        isSelected
          ? 'border-telemetry-blue bg-telemetry-blue/10 ring-1 ring-telemetry-blue/60'
          : 'border-telemetry-border/15 bg-telemetry-elevated hover:border-telemetry-border/35'
      }`}
    >
      <div className="flex items-center gap-2.5 mb-2">
        <input
          type="radio"
          name="selectedPlan"
          checked={isSelected}
          onChange={() => onSelect(plan.id)}
          className="text-telemetry-blue focus:ring-telemetry-blue"
        />
        <span className="font-semibold text-sm text-telemetry-text-primary flex items-center gap-2 flex-wrap">
          {plan.name}
          {isRecommended && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-telemetry-volt text-telemetry-base">
              Recomendado
            </span>
          )}
        </span>
        <div className="relative ml-auto">
          <button
            type="button"
            aria-label={`Detalhes do plano ${plan.name}`}
            onClick={(e) => {
              e.stopPropagation();
              setShowTooltip((prev) => !prev);
            }}
            className="w-5 h-5 rounded-full flex items-center justify-center text-[11px] bg-telemetry-base text-telemetry-text-muted hover:text-telemetry-volt border border-telemetry-border/25 cursor-pointer"
          >
            i
          </button>
          {showTooltip && (
            <div className="absolute right-0 top-7 z-50 w-56 p-3 rounded-xl bg-telemetry-base border border-telemetry-border/20 shadow-xl text-xs text-telemetry-text-muted">
              <p className="font-semibold text-telemetry-text-primary mb-1">Franquia do Plano:</p>
              <p>{tooltipText}</p>
            </div>
          )}
        </div>
      </div>
      <div className="text-2xl font-bold tabular-nums text-telemetry-text-primary mb-3">
        R$ {price.toFixed(2).replace('.', ',')}
        <span className="text-xs font-normal text-telemetry-text-muted ml-1.5">{periodLabel}</span>
      </div>
      <ul className="space-y-1.5 border-t border-telemetry-border/10 pt-3">
        {lines.map((line) => (
          <li key={line} className="text-xs text-telemetry-text-muted flex items-center gap-2">
            <span className="text-telemetry-blue font-bold" aria-hidden="true">✓</span> {line}
          </li>
        ))}
      </ul>
    </label>
  );
}
