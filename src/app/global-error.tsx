'use client';

import { useEffect } from 'react';
import { logger } from '@/lib/logger';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    logger.error('[GlobalError] Critical layout crash:', error);
  }, [error]);

  return (
    <html lang="pt-BR">
      <body className="bg-telemetry-base text-telemetry-text-primary">
        <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-8 text-center">
          <div className="rounded-full bg-red-500/15 p-4">
            <svg className="h-8 w-8 text-red-500" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-telemetry-text-primary">
            Erro crítico na aplicação
          </h2>
          <p className="max-w-md text-sm text-telemetry-text-secondary">
            Ocorreu um erro crítico. Tente recarregar a página.
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => reset()}
              className="rounded-lg bg-telemetry-volt px-4 py-2 text-sm font-medium text-telemetry-base hover:opacity-90"
            >
              Tentar novamente
            </button>
            <button
              onClick={() => { window.location.href = '/'; }}
              className="rounded-lg border border-telemetry-border/20 bg-telemetry-surface px-4 py-2 text-sm font-medium text-telemetry-text-primary hover:bg-telemetry-elevated"
            >
              Voltar ao início
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
