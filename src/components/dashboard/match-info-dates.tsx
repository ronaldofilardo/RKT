'use client';

import type { DashboardMatchPayload } from './match-card-types';
import { formatDateTimeBR } from '@/lib/format-date-time';

/**
 * Datas automáticas da partida (leitura) exibidas no modal de edição:
 * `createdAt` vem do banco no INSERT e `startedAt` é gravado quando a partida
 * transita para `IN_PROGRESS` (início da anotação). Nenhuma delas é editável.
 */
export function MatchInfoDates({ match }: { match: DashboardMatchPayload }) {
  const createdAt = formatDateTimeBR(match.createdAt);
  const startedAt = formatDateTimeBR(match.startedAt);

  return (
    <div
      data-testid="edit-match-info-dates"
      className="rounded-xl border border-white/10 bg-telemetry-card/60 px-4 py-3 space-y-1.5"
    >
      <p className="text-[11px] font-bold uppercase tracking-wide text-telemetry-text-muted">
        Datas automáticas
      </p>
      <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-telemetry-text-muted">
        <span>
          <span className="text-telemetry-text-primary/70">Criação:</span>{' '}
          {createdAt ?? '—'}
        </span>
        <span>
          <span className="text-telemetry-text-primary/70">Início da anotação:</span>{' '}
          {startedAt ?? '—'}
        </span>
      </div>
    </div>
  );
}
