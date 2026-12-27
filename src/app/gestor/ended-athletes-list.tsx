'use client';

import type { AthleteItem } from './types';

const ENDED_REASON_LABELS: Record<string, string> = {
  SELF_UNLINK: 'Pedido do atleta',
  AUTO_APPROVED: 'Auto-aprovado (SLA 5 dias úteis)',
  GESTOR_REMOVED: 'Removido pelo gestor',
};

function formatDate(iso?: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString('pt-BR');
}

/** Lista histórica somente leitura de ex-atletas desvinculados (minimização LGPD). */
export function EndedAthletesList({ athletes }: { athletes: AthleteItem[] }) {
  return (
    <div className="bg-telemetry-card rounded-xl shadow border border-telemetry-border/20 divide-y divide-telemetry-border/15">
      {athletes.map((item) => {
        const meta = item as AthleteItem & { since?: string; endedAt?: string | null; endedReason?: string | null };
        const reasonLabel = meta.endedReason ? (ENDED_REASON_LABELS[meta.endedReason] ?? 'Vínculo encerrado') : 'Vínculo encerrado';
        return (
          <div key={item.player.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 p-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-sm text-telemetry-text-primary truncate">{item.player.name}</span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-telemetry-elevated text-telemetry-text-muted border border-telemetry-border/20">
                  Desvinculado
                </span>
              </div>
              <p className="text-xs text-telemetry-text-muted mt-0.5">
                Período: {formatDate(meta.since)} → {formatDate(meta.endedAt)} · {reasonLabel}
              </p>
            </div>
            <span className="text-[11px] text-telemetry-text-muted whitespace-nowrap">
              Histórico de partidas preservado (somente leitura)
            </span>
          </div>
        );
      })}
    </div>
  );
}
