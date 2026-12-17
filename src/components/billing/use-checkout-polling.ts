'use client';

import { useEffect, useRef } from 'react';

/** Faz polling de liquidação Pix/Cartão a cada 3s com guards de aba oculta e inFlight. */
export function useCheckoutPolling(
  activeSubId: string | undefined,
  paid: boolean,
  onPaid: () => void,
  onSuccess: () => void,
) {
  const onPaidRef = useRef(onPaid);
  const onSuccessRef = useRef(onSuccess);
  onPaidRef.current = onPaid;
  onSuccessRef.current = onSuccess;

  useEffect(() => {
    if (!activeSubId || paid) return;
    let inFlight = false;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const interval = setInterval(async () => {
      if (inFlight || document.visibilityState === 'hidden') return;
      inFlight = true;
      try {
        const res = await fetch(`/api/checkout/pix-status?subscriptionId=${activeSubId}`);
        if (res.ok && (await res.json()).isPaid) {
          onPaidRef.current();
          clearInterval(interval);
          timeoutId = setTimeout(() => onSuccessRef.current(), 2000);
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
