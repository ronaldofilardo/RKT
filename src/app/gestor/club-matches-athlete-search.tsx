'use client';

interface ClubMatchesAthleteSearchProps {
  value: string;
  onChange: (value: string) => void;
}

export function ClubMatchesAthleteSearch({ value, onChange }: ClubMatchesAthleteSearchProps) {
  return (
    <input
      id="club-matches-athlete-search"
      name="athleteSearch"
      type="search"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Buscar atleta..."
      aria-label="Filtrar partidas por nome de atleta"
      className="px-2.5 py-1 rounded-lg border border-telemetry-border/10 bg-telemetry-elevated text-xs text-telemetry-text-primary placeholder:text-telemetry-text-muted/70 focus:outline-none focus:ring-1 focus:ring-telemetry-volt w-40 sm:w-44"
    />
  );
}
