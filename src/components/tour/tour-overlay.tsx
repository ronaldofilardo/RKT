'use client';

import { useEffect } from 'react';
import type { OnboardingStepContent } from '@/app/onboarding/onboarding-content.types';

interface TourOverlayProps {
  step: OnboardingStepContent;
  index: number;
  total: number;
  onPrevious: () => void;
  onNext: () => void;
  onClose: () => void;
}

export function TourOverlay({
  step,
  index,
  total,
  onPrevious,
  onNext,
  onClose,
}: TourOverlayProps) {
  const isLast = index >= total - 1;
  const isFooterStep = Boolean(step.targetSelector?.includes('footer') || step.targetSelector?.includes('undo'));
  const positionClass = isFooterStep ? 'top-12 right-3 left-3 sm:left-auto' : 'bottom-16 right-3 left-3 sm:left-auto';

  useEffect(() => {
    if (!step.targetSelector) return;
    const el = document.querySelector(step.targetSelector);
    if (!el) return;
    el.classList.add('ring-2', 'ring-telemetry-blue', 'ring-offset-2', 'ring-offset-telemetry-base', 'rounded-xl');
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return () => {
      el.classList.remove('ring-2', 'ring-telemetry-blue', 'ring-offset-2', 'ring-offset-telemetry-base', 'rounded-xl');
    };
  }, [step.targetSelector]);

  return (
    <aside
      role="dialog"
      aria-label={`Tour guiado: ${step.title}`}
      className={`fixed ${positionClass} sm:w-96 z-50 rounded-2xl border border-telemetry-blue/40 bg-telemetry-card/95 backdrop-blur p-4 shadow-2xl space-y-2.5`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-telemetry-blue">
          Tour · Etapa {index + 1} de {total}
        </span>
        <button
          type="button"
          onClick={onClose}
          className="text-xs text-telemetry-text-muted hover:text-telemetry-text-primary px-1.5 py-0.5 rounded"
        >
          Fechar
        </button>
      </div>
      <h2 className="text-sm font-bold text-telemetry-text-primary">{step.title}</h2>
      <p className="text-xs text-telemetry-text-muted leading-relaxed">{step.description}</p>
      <div className="flex items-center justify-between gap-2 pt-1">
        <button
          type="button"
          onClick={onPrevious}
          disabled={index === 0}
          className="min-h-[36px] px-3 text-xs font-semibold text-telemetry-text-muted hover:text-telemetry-text-primary disabled:opacity-40"
        >
          Voltar
        </button>
        <button
          type="button"
          onClick={isLast ? onClose : onNext}
          className="min-h-[36px] rounded-lg bg-telemetry-blue px-4 text-xs font-semibold text-white hover:bg-telemetry-blue-light"
        >
          {isLast ? 'Concluir tour' : 'Próximo'}
        </button>
      </div>
    </aside>
  );
}
