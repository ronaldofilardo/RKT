import type { BillingCycle, PlanDefinition, PlanTier } from '@/types/billing';
import { buildPlanFranchiseLines } from './signup-plan-franchise.logic';

interface SignupPlanCardProps {
  plan: PlanDefinition;
  cycle: BillingCycle;
  isSelected: boolean;
  isRecommended: boolean;
  onSelect: (id: PlanTier) => void;
}

function formatPrice(value: number): string {
  return value.toFixed(2).replace('.', ',');
}

export function SignupPlanCard({
  plan,
  cycle,
  isSelected,
  isRecommended,
  onSelect,
}: SignupPlanCardProps) {
  const price = cycle === 'YEARLY' ? plan.yearlyPrice : plan.monthlyPrice;
  const periodLabel = cycle === 'YEARLY' ? '/ano' : '/mês';
  const inputId = `signup-plan-${plan.id}`;
  const lines = buildPlanFranchiseLines(plan);

  return (
    <div
      className={`rounded-lg border p-3 transition-colors flex items-start gap-2.5 ${
        isSelected
          ? 'border-telemetry-blue bg-telemetry-blue/10 ring-1 ring-telemetry-blue'
          : 'border-telemetry-border/25 bg-telemetry-base hover:border-telemetry-border/60'
      }`}
    >
      <input
        id={inputId}
        type="radio"
        name="signup-plan"
        checked={isSelected}
        onChange={() => onSelect(plan.id)}
        className="mt-1 accent-telemetry-blue cursor-pointer"
      />
      <label htmlFor={inputId} className="min-w-0 flex-1 cursor-pointer">
        <span className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-telemetry-text-primary flex items-center gap-1.5 flex-wrap">
            {plan.name}
            {isRecommended && (
              <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-telemetry-volt/15 text-telemetry-volt">
                Recomendado
              </span>
            )}
          </span>
          <span className="text-sm font-bold text-telemetry-text-primary whitespace-nowrap">
            R$ {formatPrice(price)}
            <span className="text-[11px] font-normal text-telemetry-text-muted">{periodLabel}</span>
          </span>
        </span>
        <span className="mt-1.5 block space-y-0.5">
          {lines.map((line) => (
            <span key={line} className="text-[11px] text-telemetry-text-muted flex items-center gap-1.5">
              <span className="text-telemetry-blue" aria-hidden="true">✓</span>
              <span>{line}</span>
            </span>
          ))}
        </span>
      </label>
    </div>
  );
}
