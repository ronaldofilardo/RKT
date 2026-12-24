'use client';

import { useEffect, useRef } from 'react';

const MAX_POLL_DURATION_MS = 15 * 60 * 1000;

/** Faz polling de liquidação Pix/Cartão a cada 3s com timeout, aba oculta, inFlight e parada em falha terminal. */
export function useCheckoutPolling(
  activeSubId: string | undefined,
  paid: boolean,
  onPaid: () => void,
  onSuccess: () => void,
  onTerminalError?: (message: string) => void,
) {
  const onPaidRef = useRef(onPaid);
  const onSuccessRef = useRef(onSuccess);
  const onErrorRef = useRef(onTerminalError);
  onPaidRef.current = onPaid;
  onSuccessRef.current = onSuccess;
  onErrorRef.current = onTerminalError;

  useEffect(() => {
    if (!activeSubId || paid) return;
    let inFlight = false;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    const startedAt = Date.now();

    const interval = setInterval(async () => {
      if (Date.now() - startedAt > MAX_POLL_DURATION_MS) {
        clearInterval(interval);
        onErrorRef.current?.('Tempo limite de verificação atingido. Tente verificar novamente.');
        return;
      }
      if (inFlight || document.visibilityState === 'hidden') return;
      inFlight = true;
      try {
        const res = await fetch(`/api/checkout/pix-status?subscriptionId=${activeSubId}`);
        if (!res.ok) return;
        const data = await res.json();
        if (data.isPaid) {
          onPaidRef.current();
          clearInterval(interval);
          timeoutId = setTimeout(() => onSuccessRef.current(), 2000);
        } else if (data.isTerminalFailure) {
          clearInterval(interval);
          onErrorRef.current?.(`Pagamento não concluído (${data.terminalReason ?? 'cancelado'}). Gere uma nova cobrança.`);
        }
      } catch {
        // Falha transitória de rede ignorada; próxima tentativa em 3s.
      } finally {
        inFlight = false;
      }
    }, 3000);

    return () => {
      clearInterval(interval);
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [activeSubId, paid]);
}
