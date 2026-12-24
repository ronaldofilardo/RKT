'use client';

import { useEffect } from 'react';
import { logger } from '@/lib/logger';

interface SegmentErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
  title?: string;
  context?: string;
}

export function SegmentError({
  error,
  reset,
  title = 'Não foi possível carregar esta seção',
  context = 'SEGMENT',
}: SegmentErrorProps) {
  useEffect(() => {
    logger.error(`[${context} ERROR]`, error);
  }, [context, error]);

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 p-6 text-center bg-telemetry-base text-telemetry-text-primary">
      <h2 className="text-lg font-semibold text-telemetry-text-primary">{title}</h2>
      <p className="max-w-md text-sm text-telemetry-text-secondary">
        Tente novamente. Se o problema persistir, recarregue a página.
      </p>
      <button
        type="button"
        onClick={() => reset()}
        className="rounded-lg bg-telemetry-volt px-4 py-2 text-sm font-medium text-telemetry-base hover:opacity-90"
      >
        Tentar novamente
      </button>
    </div>
  );
}
