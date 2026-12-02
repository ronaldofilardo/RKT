import { isMatchScheduledForFuture, isMatchStartingInFuture } from './schedule-check.logic';
import { resolvePostMatchRedirect } from './new-match-ignore-warning.logic';

type ToastFn = (t: { type: 'success' | 'error' | 'info'; message: string }) => void;

export function notifyMatchCreated(isScheduled: boolean, toast: ToastFn): void {
  toast({
    type: 'success',
    message: isScheduled ? 'Partida agendada com sucesso!' : 'Partida criada com sucesso!',
  });
}

/** Extrai o id da partida criada a partir do envelope `{ data: match }` do POST. */
export function extractCreatedMatchId(response: unknown): string | null {
  const payload = response as { data?: { id?: string } | null; id?: string } | null;
  return payload?.data?.id ?? payload?.id ?? null;
}

interface CompleteMatchParams {
  date: string;
  time: string;
  responseData: unknown;
  setCreatedMatchId: (id: string | null) => void;
  setShowServerModal: (show: boolean) => void;
  toast: ToastFn;
  push: (url: string) => void;
  toAreaPath?: ((path: string) => string) | null;
}

/** Finaliza criação online: abre modal de sacador para partidas imediatas ou redireciona se agendada. */
export function completeOnlineMatchCreation({
  date,
  time,
  responseData,
  setCreatedMatchId,
  setShowServerModal,
  toast,
  push,
  toAreaPath = null,
}: CompleteMatchParams): void {
  const createdMatchId = extractCreatedMatchId(responseData);
  const isFuture = isMatchStartingInFuture(date, time);
  notifyMatchCreated(isMatchScheduledForFuture(date, time), toast);
  if (!isFuture && createdMatchId) {
    setCreatedMatchId(createdMatchId);
    setShowServerModal(true);
    return;
  }
  push(resolvePostMatchRedirect(toAreaPath, false, createdMatchId, isFuture));
}
