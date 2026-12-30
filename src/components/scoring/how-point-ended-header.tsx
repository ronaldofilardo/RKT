'use client';

import { useEffect, useState } from 'react';

const SLOW_RESPONSE_MS = 4000;

interface HowPointEndedHeaderProps {
  isProcessing?: boolean;
}

/**
 * Cabeçalho de HowPointEndedBar com altura fixa (zero CLS) e live region
 * persistente para anunciar salvamento real e espera prolongada de rede.
 */
export function HowPointEndedHeader({ isProcessing = false }: HowPointEndedHeaderProps) {
  const [isSlow, setIsSlow] = useState(false);

  useEffect(() => {
    if (!isProcessing) {
      setIsSlow(false);
      return;
    }
    const timer = window.setTimeout(() => setIsSlow(true), SLOW_RESPONSE_MS);
    return () => window.clearTimeout(timer);
  }, [isProcessing]);

  const statusText = isSlow ? 'Aguardando servidor...' : 'Salvando ponto...';

  return (
    <div className="min-h-[20px] flex items-center justify-center">
      <span role="status" aria-live="polite" className="sr-only">
        {isProcessing ? statusText : ''}
      </span>
      {isProcessing ? (
        <div
          data-testid="point-processing-indicator"
          aria-hidden="true"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold tracking-normal text-telemetry-volt"
        >
          <svg
            className="w-3.5 h-3.5 animate-spin motion-reduce:animate-none shrink-0"
            viewBox="0 0 24 24"
            fill="none"
          >
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
            <path className="opacity-90" fill="currentColor" d="M4 12a8 8 0 018-8v3a5 5 0 00-5 5H4z" />
          </svg>
          <span>{statusText}</span>
        </div>
      ) : (
        <h2 className="text-center text-xs sm:text-sm font-semibold tracking-normal text-telemetry-text-primary">
          Como terminou o ponto?
        </h2>
      )}
    </div>
  );
}
