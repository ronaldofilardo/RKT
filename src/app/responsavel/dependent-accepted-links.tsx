'use client';

import type { AcceptedLinkSummary } from '@/app/api/guardians/me/dependents/dependents-read.logic';

export function DependentAcceptedLinks({ links }: { links?: AcceptedLinkSummary[] }) {
  if (!links || links.length === 0) return null;

  return (
    <div className="p-3 rounded-xl bg-telemetry-elevated/20 border border-telemetry-border/20 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold text-telemetry-text-primary">Solicitações de Vínculo Aceitas</p>
        <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-400/10 px-2.5 py-0.5 rounded-md">
          {links.length} ativo(s)
        </span>
      </div>
      <ul className="space-y-1.5">
        {links.map((item) => (
          <li key={item.id} className="flex items-center justify-between text-[11px] text-telemetry-text-muted">
            <span>
              {item.kind === 'COACH' ? '🎾 Treinador' : '🏢 Clube'}: <strong className="text-telemetry-text-primary">{item.name}</strong>
            </span>
            <span>Aceito em {new Date(item.since).toLocaleDateString('pt-BR')}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
