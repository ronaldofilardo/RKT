import { evaluateAthleteFormAge } from '../age-form.logic';

interface AthleteAgeDisplayProps {
  birthYear: string;
  birthMonth?: string;
  birthDay?: string;
  /** Idade esportiva (por ano) — exibida quando a data está incompleta. */
  age?: number | null;
  className?: string;
}

/**
 * Bloco "Idade:" + valor, em duas linhas ao lado do campo de ano
 * (modal "Novo Atleta" e "Editar Atleta").
 *
 * - data de nascimento **completa** → idade decimal `(hoje − nascimento) ÷ 365,25`;
 * - só o ano → idade inteira por ano (nada é fabricado).
 */
export function AthleteAgeDisplay({
  birthYear, birthMonth, birthDay, age, className = '',
}: AthleteAgeDisplayProps) {
  const { decimalAge } = evaluateAthleteFormAge(birthYear, birthMonth, birthDay);

  const value =
    decimalAge !== null
      ? `${decimalAge.toFixed(2).replace('.', ',')} anos`
      : age !== null && age !== undefined
        ? `${age} anos`
        : null;

  if (value === null) return null;

  return (
    <div className={`text-xs text-telemetry-text-primary whitespace-nowrap leading-tight ${className}`}>
      <span className="block">Idade:</span>
      <span className="block font-semibold text-telemetry-volt">{value}</span>
    </div>
  );
}
