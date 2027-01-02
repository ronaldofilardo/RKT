'use client';

interface AthleteDropdownSearchProps {
  value: string;
  onChange: (value: string) => void;
  isLoading?: boolean;
}

export function AthleteDropdownSearch({ value, onChange, isLoading = false }: AthleteDropdownSearchProps) {
  return (
    <div className="px-2.5 py-2 border-b border-telemetry-border/10 bg-telemetry-elevated/60">
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Buscar atleta no sistema..."
        aria-label="Buscar atleta no sistema"
        className="w-full px-2.5 py-1.5 text-sm rounded-md bg-telemetry-base border border-telemetry-border/10 text-telemetry-text-primary placeholder:text-telemetry-text-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue focus-visible:border-telemetry-blue"
      />
      {isLoading && <p className="mt-1 text-xs text-telemetry-text-muted">Buscando atletas...</p>}
    </div>
  );
}
