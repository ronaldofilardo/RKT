'use client';

import { formatDateTimeBR } from '@/lib/format-date-time';

interface MatchCardDatesProps {
  match: { createdAt?: string | null; startedAt?: string | null };
}

/**
 * Linha de datas do card da listagem: **criação** (automática no banco) e
 * **início da anotação** (registrado quando a partida transita para
 * `IN_PROGRESS`, ou seja, quando o anotador define o sacador e começa a
 * anotar). Datas de realização continuam no rodapé (`scheduledAt`).
 */
export function MatchCardDates({ match }: MatchCardDatesProps) {
  const createdAt = formatDateTimeBR(match.createdAt);
  const startedAt = formatDateTimeBR(match.startedAt);

  if (!createdAt && !startedAt) return null;

  return (
    <div
      data-testid="match-card-dates"
      className="px-4 pb-2 pt-1 flex flex-wrap gap-x-3 text-[11px] font-medium text-telemetry-text-muted/70"
    >
      {createdAt && (
        <span title="Data de criação da partida">
          <span aria-hidden="true">🧾</span> Criada {createdAt}
        </span>
      )}
      {startedAt && (
        <span title="Início da anotação (1º ponto)">
          <span aria-hidden="true">✏️</span> Anotação {startedAt}
        </span>
      )}
    </div>
  );
}
