/**
 * Helper para verificar se a partida deve ser tratada como "agendada":
 * - Data diferente da data atual (em horário local).
 * Partidas na mesma data do dia corrente iniciam imediatamente após a criação.
 */
export function isMatchScheduledForFuture(
  dateStr?: string,
  _timeStr?: string,
  now: Date = new Date(),
): boolean {
  if (!dateStr) return false;

  const [year, month, day] = dateStr.split('-').map(Number);
  if (!year || !month || !day) return false;

  return year !== now.getFullYear() || month !== now.getMonth() + 1 || day !== now.getDate();
}

/**
 * Datas passadas ou de hoje são "para anotar já": o pós-criação abre a
 * escolha do sacador e leva direto ao placar, independentemente do horário.
 * Só partida com data futura é levada ao detalhe (`/match/[id]`).
 */
export function isMatchStartingInFuture(
  dateStr?: string,
  _timeStr?: string,
  now: Date = new Date(),
): boolean {
  if (!dateStr) return false;

  const [year, month, day] = dateStr.split('-').map(Number);
  if (!year || !month || !day) return false;

  const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const scheduledDay = startOfDay(new Date(year, month - 1, day));
  const today = startOfDay(now);

  return scheduledDay > today;
}
