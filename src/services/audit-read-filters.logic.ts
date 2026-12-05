export interface DateRangeFilter {
  gte?: Date;
  lte?: Date;
}

/** Constrói filtro de intervalo de datas para Prisma, expandindo `YYYY-MM-DD` em `to` para o fim do dia UTC. */
export function buildDateRange(from?: string, to?: string): DateRangeFilter | undefined {
  if (!from && !to) return undefined;
  const range: DateRangeFilter = {};
  if (from) range.gte = new Date(from.length === 10 ? `${from}T00:00:00.000Z` : from);
  if (to) range.lte = new Date(to.length === 10 ? `${to}T23:59:59.999Z` : to);
  return range;
}

/** Fatia resultado `take: limit + 1` em `{ items, nextCursor }` para paginação determinística por cursor. */
export function sliceCursorPage<T extends { id: string }>(
  rows: T[],
  limit: number,
): { items: T[]; nextCursor: string | null } {
  const hasMore = rows.length > limit;
  const items = hasMore ? rows.slice(0, limit) : rows;
  const nextCursor = hasMore ? items[items.length - 1].id : null;
  return { items, nextCursor };
}
