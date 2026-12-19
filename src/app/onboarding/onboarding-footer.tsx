'use client';

import Link from 'next/link';

interface OnboardingFooterProps {
  step: number;
  isLast: boolean;
  saving: boolean;
  dontShowAgain: boolean;
  onToggleDontShow: (checked: boolean) => void;
  onPrevious: () => void;
  onNext: () => void;
  onSkip: () => void;
  onComplete: () => void;
}

export function OnboardingFooter({
  step, isLast, saving, dontShowAgain, onToggleDontShow,
  onPrevious, onNext, onSkip, onComplete,
}: OnboardingFooterProps) {
  return (
    <div className="space-y-4">
      <label className="inline-flex min-h-[44px] items-center gap-2.5 cursor-pointer select-none text-sm text-telemetry-text-muted hover:text-telemetry-text-primary">
        <input
          type="checkbox"
          checked={dontShowAgain}
          onChange={(e) => onToggleDontShow(e.target.checked)}
          className="h-4 w-4 rounded border-telemetry-border text-telemetry-blue"
        />
        <span>Não mostrar esta introdução novamente</span>
      </label>

      {isLast && (
        <p className="text-sm">
          <Link href="/help" className="text-telemetry-blue hover:text-telemetry-blue-light hover:underline font-medium">
            Abrir guia completo na Academy →
          </Link>
        </p>
      )}

      <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
        <button
          type="button"
          onClick={onPrevious}
          disabled={step === 0 || saving}
          className="min-h-[44px] px-4 py-2 text-sm font-semibold text-telemetry-text-muted hover:text-telemetry-text-primary disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Voltar
        </button>
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onSkip}
            disabled={saving}
            className="min-h-[44px] px-4 py-2 text-sm font-medium text-telemetry-text-muted hover:text-telemetry-text-primary disabled:opacity-40"
          >
            Pular Introdução
          </button>
          <button
            type="button"
            onClick={isLast ? onComplete : onNext}
            disabled={saving}
            aria-busy={saving}
            className="min-h-[44px] bg-telemetry-blue hover:bg-telemetry-blue-light text-white font-semibold py-2 px-6 rounded-lg text-sm disabled:opacity-50"
          >
            {saving ? 'Abrindo...' : isLast ? 'Concluir' : 'Avançar'}
          </button>
        </div>
      </div>
    </div>
  );
}
