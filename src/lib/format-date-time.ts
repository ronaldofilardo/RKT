/**
 * Formatadores de data no padrão pt-BR usados em listagem, detalhe e relatório
 * da partida. Devolvem `null` quando o valor é ausente ou inválido, cabendo ao
 * chamador decidir o placeholder.
 */

const DATE_TIME_OPTIONS: Intl.DateTimeFormatOptions = {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
};

function toDate(value?: string | Date | null): Date | null {
  if (!value) return null;
  const date = typeof value === 'string' ? new Date(value) : value;
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Ex.: `28/11/2026 14:32`. */
export function formatDateTimeBR(value?: string | Date | null): string | null {
  return toDate(value)?.toLocaleString('pt-BR', DATE_TIME_OPTIONS) ?? null;
}

/** Ex.: `28/11/2026`. */
export function formatDateBR(value?: string | Date | null): string | null {
  return toDate(value)?.toLocaleDateString('pt-BR') ?? null;
}
