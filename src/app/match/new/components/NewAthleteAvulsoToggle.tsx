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
      <label htmlFor="new-athlete-avulso" className="space-y-1 cursor-pointer flex-1">
        <span className="block text-sm font-medium text-telemetry-text-primary">
          Atleta avulso (adversário sem cadastro)
        </span>
        <span className="block text-xs text-telemetry-text-muted leading-relaxed">
          Dispensa data de nascimento, apelido, sexo, categoria, habilidades e ranking (UF, cidade e
          clube seguem opcionais e são salvos se preenchidos). Não cria conta nem vincula ao clube.
        </span>
        <span className="block text-xs text-amber-300/90 leading-relaxed">
          Partidas com atleta avulso ficam <strong>restritas ao círculo</strong> (nunca públicas,
          limite de 5 espectadores autenticados) e o nome do avulso aparece{' '}
          <strong>anonimizado</strong> para todos os espectadores.
        </span>
      </label>
    </div>
  );
}
