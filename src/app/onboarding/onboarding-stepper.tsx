import type { OnboardingStepContent } from './onboarding-content.types';

interface OnboardingStepperProps {
  current: number;
  steps: OnboardingStepContent[];
}

export function OnboardingStepper({ current, steps }: OnboardingStepperProps) {
  const activeStep = steps[current];
  return (
    <div className="space-y-1.5">
      <ol className="flex items-start gap-2" aria-label="Progresso da introdução">
        {steps.map((step, index) => {
          const isCurrent = index === current;
          const isDone = index < current;
          return (
            <li
              key={`${index}-${step.label}`}
              className="flex-1 min-w-0"
              aria-current={isCurrent ? 'step' : undefined}
            >
              <div
                className={`h-1.5 rounded-full transition-colors ${
                  isDone || isCurrent ? 'bg-telemetry-blue' : 'bg-telemetry-border/20'
                }`}
              />
              <span
                className={`mt-1.5 hidden sm:block truncate text-[11px] font-medium ${
                  isCurrent ? 'text-telemetry-text-primary' : 'text-telemetry-text-muted'
                }`}
              >
                {step.label}
              </span>
            </li>
          );
        })}
      </ol>
      {activeStep && (
        <p className="sm:hidden text-[11px] font-medium text-telemetry-text-primary text-center">
          {current + 1}/{steps.length} · {activeStep.label}
        </p>
      )}
    </div>
  );
}
