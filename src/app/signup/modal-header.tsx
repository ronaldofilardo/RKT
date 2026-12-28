'use client';

interface ModalHeaderProps {
  step: 1 | 2;
  onClose: () => void;
}

/** Progresso por etapa (§3.4 do plano): Etapa 1 = 50%, Etapa 2 = 100%. */
const PROGRESS_BY_STEP: Record<1 | 2, number> = { 1: 50, 2: 100 };

export function ModalHeader({ step, onClose }: ModalHeaderProps) {
  const progress = PROGRESS_BY_STEP[step];

  return (
    <div className="mb-6">
      <div className="flex justify-between items-start">
        <div>
          <h2 id="gestor-modal-title" className="text-xl font-bold text-telemetry-text-primary">
            Cadastro de Clube / Academia
          </h2>
          <p className="text-xs text-telemetry-text-muted mt-0.5">
            {step === 1 ? 'Dados da Pessoa Jurídica' : 'Conta do Responsável'}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar"
          className="text-telemetry-text-muted hover:text-telemetry-text-primary p-1 rounded-lg transition-colors cursor-pointer"
        >
          ✕
        </button>
      </div>
      <div
        role="progressbar"
        aria-label="Progresso do cadastro"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
        data-testid="gestor-onboarding-progress"
        className="mt-3 h-1.5 w-full bg-telemetry-elevated border border-telemetry-border/20 rounded-full overflow-hidden"
      >
        <div
          data-testid="gestor-onboarding-progress-fill"
          className="h-full bg-telemetry-blue rounded-full transition-[width] duration-200"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

interface ModalErrorProps {
  error: string | null;
}

export function ModalError({ error }: ModalErrorProps) {
  if (!error) return null;
  return (
    <div
      role="alert"
      className="mb-4 p-3 bg-telemetry-error/10 border border-telemetry-error/30 text-telemetry-error dark:text-red-300 text-sm rounded-lg"
    >
      {error}
    </div>
  );
}
