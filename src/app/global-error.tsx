'use client';

import { useEffect } from 'react';
import { logger } from '@/lib/logger';
import { Button } from '@/components/ui/button';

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
        <div className="flex min-h-dvh flex-col items-center justify-center gap-5 p-6 text-center">
          <div className="rounded-full border border-telemetry-error/30 bg-telemetry-error/10 p-4">
            <svg className="h-8 w-8 text-telemetry-error dark:text-red-300" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
            </svg>
          </div>
          <h1 className="text-xl font-semibold text-telemetry-text-primary">
            Erro crítico na aplicação
          </h1>
          <p className="max-w-md text-sm text-telemetry-text-muted">
            Ocorreu um erro crítico. Tente recarregar a página.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button variant="primary" onClick={() => reset()}>
              Tentar novamente
            </Button>
            <Button variant="secondary" onClick={() => { window.location.href = '/login'; }}>
              Voltar ao início
            </Button>
          </div>
        </div>
      </body>
    </html>
  );
}
