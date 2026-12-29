'use client';

import type { ClubAthletesState } from './use-club-athletes';

export function ClubeDrawerAthletesList({ state }: { state: ClubAthletesState }) {
  return (
    <section className="space-y-3">
      <h4 className="text-sm font-semibold text-telemetry-text-primary">
        Atletas ({state.items.length})
      </h4>
      <div className="bg-telemetry-card rounded-xl border border-telemetry-border/20 px-4 py-3">
        {state.status === 'loading' && (
          <p className="text-xs text-telemetry-text-muted">Carregando atletas...</p>
        )}
        {state.status === 'error' && (
          <p className="text-xs text-telemetry-error">{state.message}</p>
        )}
        {state.status === 'success' && state.items.length === 0 && (
          <p className="text-xs text-telemetry-text-muted">Nenhum atleta vinculado a esta academia.</p>
        )}
        {state.status === 'success' && state.items.length > 0 && (
          <ul className="divide-y divide-telemetry-border/10">
            {state.items.map((athlete) => (
              <li key={athlete.id} className="py-2 text-sm text-telemetry-text-primary">
                {athlete.name}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
