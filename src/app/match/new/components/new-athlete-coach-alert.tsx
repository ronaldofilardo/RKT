interface NewAthleteCoachAlertProps {
  isParticular: boolean;
  /** Maioridade civil (data de nascimento completa) — nunca a idade por ano. */
  isMinor: boolean;
  /** Idade esportiva (apenas ano), usada apenas para exibição. */
  age?: number | null;
}

export function NewAthleteCoachAlert({ isParticular, isMinor, age }: NewAthleteCoachAlertProps) {
  if (!isParticular) return null;

  if (isMinor) {
    const ageLabel = age !== null && age !== undefined ? ` (${age} anos)` : '';
    return (
      <div role="alert" className="p-3 bg-telemetry-error/10 border border-telemetry-error/30 text-telemetry-error text-xs rounded-lg flex items-start gap-2">
        <span className="flex-shrink-0">⚠️</span>
        <span>
          <strong>Cadastro Bloqueado:</strong> Atleta menor de idade{ageLabel}. O ECA Digital (Lei 15.211/2025) veda o cadastro de menores por treinadores particulares. Solicite ao responsável legal cadastrar o menor e indicar você como treinador.
        </span>
      </div>
    );
  }

  return (
    <div className="p-2.5 bg-telemetry-alert/10 border border-telemetry-alert/30 text-telemetry-alert-light text-xs rounded-lg flex items-center gap-2">
      <span className="flex-shrink-0">ℹ️</span>
      <span>
        <strong>Treinador Particular:</strong> O ECA Digital veda o cadastro de atletas menores de 18 anos por pessoa física. Menores devem ser cadastrados pelo responsável legal.
      </span>
    </div>
  );
}
