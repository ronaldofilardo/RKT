import type { BillingCycle, PlanDefinition, PlanTier } from '@/types/billing';
import type { SignupRoleSelection } from './use-signup-form';
import { SignupPlanCard } from './signup-plan-card';

interface SignupPlanPickerProps {
  isOpen: boolean;
  role: SignupRoleSelection;
  plans: PlanDefinition[];
  recommendedPlanId: PlanTier | null;
  selectedPlanId: PlanTier | null;
  cycle: BillingCycle;
  optedFree: boolean;
  onCycleChange: (cycle: BillingCycle) => void;
  onSelectPlan: (id: PlanTier) => void;
  onChooseFree: () => void;
}

const CYCLE_BTN = 'px-2 py-0.5 rounded-full text-[11px] font-medium transition-colors cursor-pointer';
const ACTIVE_CYCLE = 'bg-telemetry-blue text-white';
const IDLE_CYCLE = 'text-telemetry-text-muted hover:text-telemetry-text-primary';

export function SignupPlanPicker({
  isOpen, role, plans, recommendedPlanId, selectedPlanId, cycle, optedFree,
  onCycleChange, onSelectPlan, onChooseFree,
}: SignupPlanPickerProps) {
  if (!isOpen || !role || plans.length === 0) return null;

  return (
    <fieldset className="rounded-lg border border-telemetry-border/20 bg-telemetry-base/60 p-3 space-y-2.5">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <legend className="text-xs font-semibold text-telemetry-text-primary">Planos indicados para o seu perfil</legend>
        <div className="flex items-center gap-1 rounded-full bg-telemetry-base p-0.5 border border-telemetry-border/20">
          <button type="button" onClick={() => onCycleChange('MONTHLY')} aria-pressed={cycle === 'MONTHLY'} className={`${CYCLE_BTN} ${cycle === 'MONTHLY' ? ACTIVE_CYCLE : IDLE_CYCLE}`}>
            Mensal
          </button>
          <button type="button" onClick={() => onCycleChange('YEARLY')} aria-pressed={cycle === 'YEARLY'} className={`${CYCLE_BTN} ${cycle === 'YEARLY' ? ACTIVE_CYCLE : IDLE_CYCLE}`}>
            Anual <span className="text-[10px] opacity-90">(Pague 10, leve 12)</span>
          </button>
        </div>
      </div>
      <div className="space-y-2">
        {plans.map((plan) => (
          <SignupPlanCard
            key={plan.id}
            plan={plan}
            cycle={cycle}
            isSelected={selectedPlanId === plan.id}
            isRecommended={recommendedPlanId === plan.id}
            onSelect={onSelectPlan}
          />
        ))}
      </div>
      <button type="button" onClick={onChooseFree} className="w-full text-center text-xs font-medium text-telemetry-blue hover:text-telemetry-blue-light hover:underline py-1 cursor-pointer">
        Prefiro começar grátis primeiro
      </button>
      {optedFree && (
        <p className="text-[11px] text-center text-telemetry-text-muted">
          Você começará grátis (degustação). Poderá assinar quando quiser.
        </p>
      )}
    </fieldset>
  );
}
