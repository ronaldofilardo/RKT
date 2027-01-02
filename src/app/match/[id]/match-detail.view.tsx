'use client';

import { useRouter } from 'next/navigation';
import { useAreaPath } from '@/hooks/use-area-path';
import { formatDateTimeBR } from '@/lib/format-date-time';
import type { MatchDetail } from './match-detail.types';

const STATE_LABELS: Record<string, { label: string; className: string }> = {
  SCHEDULED: { label: 'Agendada', className: 'bg-telemetry-purple/15 text-telemetry-purple' },
  IN_PROGRESS: { label: 'Em andamento', className: 'bg-telemetry-alert/20 text-telemetry-alert' },
  FINISHED: { label: 'Finalizada', className: 'bg-telemetry-volt/15 text-telemetry-volt' },
  CANCELLED: { label: 'Cancelada', className: 'bg-telemetry-elevated/60 text-telemetry-text-muted' },
};

function DateRow({ label, value, hint }: { label: string; value?: string | null; hint?: string }) {
  const formatted = formatDateTimeBR(value);
  if (!formatted) return null;
  return (
    <div className="flex items-baseline justify-between gap-4 text-sm">
      <span className="text-telemetry-text-muted">{label}</span>
      <span className="font-medium text-telemetry-text-primary tabular-nums" title={hint}>{formatted}</span>
    </div>
  );
}

export function MatchDetailView({ match, onBack }: { match: MatchDetail; onBack: () => void }) {
  const router = useRouter();
  const toAreaPath = useAreaPath();

  const isDoubles = match.matchType === 'DOUBLES';
  const state = STATE_LABELS[match.state] ?? { label: match.state, className: 'bg-telemetry-elevated/60 text-telemetry-text-muted' };
  const p1Name = isDoubles && match.player1Partner ? `${match.player1.name} / ${match.player1Partner.name}` : match.player1.name;
  const p2Name = isDoubles && match.player2Partner ? `${match.player2.name} / ${match.player2Partner.name}` : match.player2.name;
  const isFinished = match.state === 'FINISHED';
  const primary = isFinished
    ? { label: 'Ver relatório', target: `/match/${match.id}/report` }
    : { label: match.state === 'IN_PROGRESS' ? 'Continuar anotação' : 'Abrir placar', target: `/match/${match.id}/scoring` };

  return (
    <main className="max-w-3xl mx-auto px-4 py-6 space-y-4">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{p1Name} vs {p2Name}</h1>
          <p className="text-sm text-telemetry-text-muted mt-1">
            {[match.format, isDoubles ? 'Duplas' : 'Simples', match.tournamentName, match.clubName]
              .filter(Boolean).join(' · ')}
          </p>
        </div>
        <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${state.className}`}>{state.label}</span>
      </header>

      <section className="rounded-xl border border-telemetry-border/10 bg-telemetry-card p-4 space-y-3">
        <h2 className="text-xs font-bold text-telemetry-text-muted">Datas</h2>
        <DateRow label="Criação da partida" value={match.createdAt} hint="Preenchida automaticamente ao criar" />
        <DateRow label="Início da anotação" value={match.startedAt} hint="Registrado ao iniciar a anotação" />
        <DateRow label="Data de realização" value={match.scheduledAt} />
        <DateRow label="Finalização" value={match.finishedAt} />
        {!match.createdAt && !match.startedAt && !match.scheduledAt && (
          <p className="text-sm text-telemetry-text-muted">Nenhuma data registrada.</p>
        )}
      </section>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => router.push(toAreaPath(primary.target) as never)}
          className="px-5 py-2.5 bg-telemetry-volt text-telemetry-base font-bold rounded-xl text-sm hover:opacity-90 transition-opacity cursor-pointer"
        >
          {primary.label}
        </button>
        <button
          type="button"
          onClick={onBack}
          className="px-5 py-2.5 border border-telemetry-border/10 hover:bg-telemetry-elevated/50 font-semibold rounded-xl text-sm transition-colors cursor-pointer"
        >
          ← Dashboard
        </button>
      </div>
    </main>
  );
}
