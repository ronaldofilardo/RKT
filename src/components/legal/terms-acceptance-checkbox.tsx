'use client';

interface TermsAcceptanceCheckboxProps {
  id?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  labelPrefix?: string;
}

/** Checkbox reutilizável de aceite dos Termos de Uso e Política de Privacidade (Camada 1). */
export function TermsAcceptanceCheckbox({
  id = 'accept-layer1-terms',
  checked,
  onChange,
  disabled = false,
  labelPrefix = 'Li e aceito os',
}: TermsAcceptanceCheckboxProps) {
  return (
    <label
      htmlFor={id}
      className="flex items-start gap-2.5 text-xs text-telemetry-text-muted leading-relaxed cursor-pointer border border-telemetry-border/20 rounded-lg p-2.5 bg-telemetry-base/40"
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 cursor-pointer shrink-0"
      />
      <span>
        {labelPrefix}{' '}
        <a
          href="/termos"
          target="_blank"
          rel="noopener noreferrer"
          className="text-telemetry-blue font-semibold underline hover:opacity-80"
        >
          Termos de Uso
        </a>{' '}
        e a{' '}
        <a
          href="/privacidade"
          target="_blank"
          rel="noopener noreferrer"
          className="text-telemetry-blue font-semibold underline hover:opacity-80"
        >
          Política de Privacidade
        </a>
        .
      </span>
    </label>
  );
}
