import { formatCpfInput } from '@/app/signup/signup-validation.logic';

interface CheckoutCpfPromptProps {
  error: string | null;
  needsCpf: boolean;
  cpf: string;
  onCpfChange: (value: string) => void;
}

export function CheckoutCpfPrompt({
  error,
  needsCpf,
  cpf,
  onCpfChange,
}: CheckoutCpfPromptProps) {
  if (!error && !needsCpf) return null;

  return (
    <div className="space-y-2.5">
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-telemetry-error/30 bg-telemetry-error/10 p-2.5 text-xs text-telemetry-error"
        >
          {error}
        </div>
      )}
      {needsCpf && (
        <div className="space-y-1">
          <label htmlFor="checkout-cpf" className="block text-xs font-medium text-telemetry-text-primary">
            CPF para emissão da cobrança
          </label>
          <input
            id="checkout-cpf"
            type="text"
            inputMode="numeric"
            placeholder="000.000.000-00"
            value={cpf}
            onChange={(e) => onCpfChange(formatCpfInput(e.target.value))}
            className="w-full rounded-lg border border-telemetry-border/20 bg-telemetry-base px-3 py-2 text-sm text-telemetry-text-primary focus:border-telemetry-blue focus:outline-none focus:ring-1 focus:ring-telemetry-blue"
          />
          <p className="text-[11px] text-telemetry-text-secondary">
            Esse CPF será salvo na sua conta para cobrança e também permitirá login por CPF.
          </p>
        </div>
      )}
    </div>
  );
}
