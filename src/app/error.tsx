'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { logger } from '@/lib/logger';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    logger.error('[ErrorBoundary]', error);
  }, [error]);

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-5 bg-telemetry-base p-6 text-center text-telemetry-text-primary">
      <div className="rounded-full border border-telemetry-error/30 bg-telemetry-error/10 p-4">
        <svg className="h-8 w-8 text-telemetry-error" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
        </svg>
      </div>
      <div className="max-w-md space-y-2">
        <h2 className="text-xl font-semibold text-telemetry-text-primary">
          Não foi possível abrir esta tela agora
        </h2>
        <p className="text-sm leading-relaxed text-telemetry-text-muted">
          Isso pode acontecer por uma falha rápida de conexão ou atualização do sistema. Seus dados continuam salvos. Clique em Tentar novamente ou volte ao início.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="min-h-[44px] rounded-xl bg-telemetry-blue px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-telemetry-blue/90"
        >
          Tentar novamente
        </button>
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center rounded-xl border border-telemetry-border/30 bg-telemetry-card px-5 py-2.5 text-sm font-medium text-telemetry-text-primary transition-colors hover:bg-telemetry-elevated"
        >
          Voltar ao início
        </Link>
      </div>
      {process.env.NODE_ENV === 'development' && (
        <pre className="mt-4 max-w-2xl overflow-auto rounded-lg border border-telemetry-border/20 bg-telemetry-card p-4 text-left text-xs text-telemetry-text-muted">
          {error.message}
          {'\n'}
          {error.stack}
        </pre>
      )}
    </div>
  );
}
