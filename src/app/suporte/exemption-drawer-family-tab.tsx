'use client';

import type { ExemptionFamilyLinks } from './exemptions.api';

export function ExemptionDrawerFamilyTab({ familyLinks }: { familyLinks: ExemptionFamilyLinks }) {
  const { dependents, holder } = familyLinks;
  return (
    <div className="space-y-4">
      {holder && (
        <section className="space-y-2">
          <h4 className="text-xs font-semibold uppercase tracking-wide text-telemetry-text-muted">
            Responsável / Titular
          </h4>
          <div className="bg-telemetry-card rounded-xl border border-telemetry-border/20 p-3.5 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold text-telemetry-text-primary">{holder.name}</p>
              <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-telemetry-purple/20 text-telemetry-purple border border-telemetry-purple/30">
                {holder.planLabel}
              </span>
            </div>
            <p className="text-xs text-telemetry-text-muted">{holder.email}</p>
          </div>
        </section>
      )}
      {dependents.length > 0 && (
        <section className="space-y-2">
          <h4 className="text-xs font-semibold uppercase tracking-wide text-telemetry-text-muted">
            Dependentes & Menores ({dependents.length})
          </h4>
          <ul className="bg-telemetry-card rounded-xl border border-telemetry-border/20 divide-y divide-telemetry-border/15">
            {dependents.map((dep) => (
              <li key={dep.playerId} className="p-3.5 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-telemetry-text-primary truncate">{dep.name}</p>
                  <p className="text-xs text-telemetry-text-muted truncate">
                    {dep.kind === 'MINOR' ? 'Menor sob tutela' : 'Beneficiário 18+ (Família)'}
                    {dep.email ? ` · ${dep.email}` : ' · Sem conta'}
                  </p>
                </div>
                <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border whitespace-nowrap ${
                  dep.hasActiveClub
                    ? 'bg-telemetry-orange/15 text-telemetry-orange border-telemetry-orange/30'
                    : dep.coveredByFamily
                      ? 'bg-telemetry-volt/15 text-telemetry-volt border-telemetry-volt/30'
                      : 'bg-telemetry-elevated text-telemetry-text-muted border-telemetry-border/30'
                }`}>
                  {dep.hasActiveClub ? 'Vínculo em Academia' : dep.coveredByFamily ? 'Coberto (Família)' : 'Fora da cota'}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
