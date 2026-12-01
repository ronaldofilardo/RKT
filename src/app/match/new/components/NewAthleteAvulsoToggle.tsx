interface NewAthleteAvulsoToggleProps {
  checked: boolean;
  disabled: boolean;
  onChange: (checked: boolean) => void;
}

export function NewAthleteAvulsoToggle({
  checked,
  disabled,
  onChange,
}: NewAthleteAvulsoToggleProps) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-telemetry-elevated p-3 hover:border-white/20 transition-colors">
      <input
        id="new-athlete-avulso"
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-4 w-4 rounded border-white/20 bg-telemetry-card accent-telemetry-blue cursor-pointer"
      />
      <label htmlFor="new-athlete-avulso" className="space-y-0.5 cursor-pointer flex-1">
        <span className="block text-sm font-medium text-telemetry-text-primary">
          Atleta avulso (cadastro rápido)
        </span>
        <span className="block text-xs text-telemetry-text-muted">
          Cria o atleta apenas com o nome; clube, cidade e demais campos ficam opcionais.
        </span>
      </label>
    </div>
  );
}
