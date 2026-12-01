/**
 * Helper para verificar se a partida deve ser tratada como "agendada":
 * - Data diferente da data atual (em horário local) OU
 * - Início com mais de 5 minutos da hora atual.
 */
export function isMatchScheduledForFuture(
  dateStr?: string,
  timeStr?: string,
  now: Date = new Date(),
): boolean {
  if (!dateStr) return false;

  const [year, month, day] = dateStr.split('-').map(Number);

  if (!year || !month || !day) {
    return false;
  }

  const nowYear = now.getFullYear();
  const nowMonth = now.getMonth() + 1;
  const nowDay = now.getDate();

  // 1. Data diferente da atual (em termos de dia, mês ou ano local)
  if (year !== nowYear || month !== nowMonth || day !== nowDay) {
    return true;
  }

  // 2. Mesma data: horário é opcional. Se não houver horário, não é considerado agendado para o futuro
  if (!timeStr) return false;

  const [hours, minutes] = timeStr.split(':').map(Number);
  if (isNaN(hours) || isNaN(minutes)) {
    return false;
  }

  // Mesma data, mas horário com mais de 5 minutos da hora atual:
  const scheduledTime = new Date(year, month - 1, day, hours, minutes, 0, 0);
  const diffMs = scheduledTime.getTime() - now.getTime();
  const fiveMinutesMs = 5 * 60 * 1000;

  return diffMs > fiveMinutesMs;
}

/**
 * Datas passadas ou de hoje são "para anotar já": o pós-criação leva direto ao
 * placar. Só partida que ainda vai começar (futura, ou hoje com horário
 * adiantado) é levada ao detalhe (`/match/[id]`).
 *
 * Diferente de `isMatchScheduledForFuture`, que considera "agendada" qualquer
 * data diferente da atual — inclusive no passado.
 */
export function isMatchStartingInFuture(
  dateStr?: string,
  timeStr?: string,
  now: Date = new Date(),
): boolean {
  if (!dateStr) return false;

  const [year, month, day] = dateStr.split('-').map(Number);
  if (!year || !month || !day) return false;

  const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const scheduledDay = startOfDay(new Date(year, month - 1, day));
  const today = startOfDay(now);

  if (scheduledDay !== today) return scheduledDay > today;
  if (!timeStr) return false;

  const [hours, minutes] = timeStr.split(':').map(Number);
  if (isNaN(hours) || isNaN(minutes)) return false;

  const scheduledTime = new Date(year, month - 1, day, hours, minutes, 0, 0).getTime();
  return scheduledTime - now.getTime() > 5 * 60 * 1000;
}
