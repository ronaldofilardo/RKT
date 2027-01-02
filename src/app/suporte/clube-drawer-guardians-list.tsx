'use client';

import type { ClubGuardianGroup } from './clubes.api';

interface ClubeDrawerGuardiansListProps {
  groups: ClubGuardianGroup[];
  status: 'idle' | 'loading' | 'error' | 'success';
  errorMessage?: string;
}

export function ClubeDrawerGuardiansList({ groups, status, errorMessage }: ClubeDrawerGuardiansListProps) {
  return (
    <section className="space-y-3">
      <h4 className="text-sm font-semibold text-telemetry-text-primary">
        Responsáveis & Menores ({groups.length})
      </h4>
      <div className="bg-telemetry-card rounded-xl border border-telemetry-border/20 px-4 py-3 space-y-3">
        {status === 'loading' && (
          <p className="text-xs text-telemetry-text-muted">Carregando responsáveis...</p>
        )}
        {status === 'error' && (
          <p className="text-xs text-telemetry-error">{errorMessage ?? 'Erro ao carregar responsáveis.'}</p>
        )}
        {status === 'success' && groups.length === 0 && (
          <p className="text-xs text-telemetry-text-muted">Nenhum responsável com menor vinculado a esta academia.</p>
        )}
        {status === 'success' && groups.length > 0 && (
          <ul className="divide-y divide-telemetry-border/15 space-y-2.5">
            {groups.map((group) => (
              <li key={group.guardianId} className="pt-2.5 first:pt-0 space-y-1.5">
                <div>
                  <p className="text-sm font-semibold text-telemetry-text-primary">{group.name}</p>
                  {group.email && <p className="text-xs text-telemetry-text-muted">{group.email}</p>}
                </div>
                <ul className="pl-3 border-l border-telemetry-border/30 space-y-1">
                  {group.minors.map((minor) => (
                    <li key={minor.playerId} className="text-xs text-telemetry-text-secondary flex items-center justify-between gap-2">
                      <span>{minor.name}</span>
                      {minor.relation && (
                        <span className="px-1.5 py-0.5 rounded bg-telemetry-elevated text-[10px] text-telemetry-text-muted">
                          {minor.relation}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
