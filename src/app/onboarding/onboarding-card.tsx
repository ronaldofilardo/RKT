import type { OnboardingProfileContent, OnboardingStepContent } from './onboarding-content';
import { CheckIcon, CompassIcon } from '@/components/ui/status-icons';

interface OnboardingCardProps {
  content: OnboardingProfileContent;
  step: OnboardingStepContent;
  index: number;
  total: number;
  onOpenGuidedDemo?: () => void;
}

export function OnboardingCard({ content, step, index, total, onOpenGuidedDemo }: OnboardingCardProps) {
  return (
    <section className="bg-telemetry-card border border-telemetry-border/15 rounded-2xl p-6 shadow-sm">
      <div className="flex items-center gap-3 mb-4">
        <span className="text-3xl" aria-hidden="true">{content.icon}</span>
        <div>
          <p className="text-xs text-telemetry-text-muted">
            Etapa {index + 1} de {total}
          </p>
          <p className="text-sm font-semibold text-telemetry-blue">{content.label}</p>
        </div>
      </div>

      <h1 className="text-xl sm:text-2xl font-bold text-telemetry-text-primary">{step.title}</h1>
      <p className="mt-2 text-sm text-telemetry-text-muted leading-relaxed">{step.description}</p>

      <ul className="mt-4 space-y-2">
        {step.highlights.map((highlight) => (
          <li key={highlight} className="flex gap-2 text-sm text-telemetry-text-primary">
            <CheckIcon className="w-4 h-4 text-telemetry-volt shrink-0 mt-0.5" />
            <span>{highlight}</span>
          </li>
        ))}
      </ul>

      {step.isDemoScoring && onOpenGuidedDemo && (
        <div className="mt-5 pt-4 border-t border-telemetry-border/15">
          <button
            type="button"
            onClick={onOpenGuidedDemo}
            className="min-h-[40px] inline-flex items-center gap-2 rounded-lg border border-telemetry-blue/40 bg-telemetry-blue/10 px-4 py-2 text-xs font-semibold text-telemetry-blue-light hover:bg-telemetry-blue/20"
          >
            <CompassIcon className="w-4 h-4 shrink-0" /> Abrir demonstração interativa de /scoring
          </button>
        </div>
      )}
    </section>
  );
}
