'use client';

import { useEffect, type ReactNode } from 'react';

interface PortraitOnlyGuardProps {
  children: ReactNode;
}

/**
 * Garante experiência exclusivamente vertical em /scoring:
 * - Tenta travar via Screen Orientation API (PWA / fullscreen Android).
 * - Exibe overlay bloqueante em paisagem móvel (altura reduzida).
 * - Centraliza em coluna única de largura mobile em telas grandes.
 */
export function PortraitOnlyGuard({ children }: PortraitOnlyGuardProps) {
  useEffect(() => {
    const orientation = typeof screen !== 'undefined'
      ? (screen.orientation as (ScreenOrientation & { lock?: (mode: string) => Promise<void> }) | undefined)
      : undefined;
    if (!orientation || typeof orientation.lock !== 'function') return;
    try {
      const result = orientation.lock('portrait-primary');
      if (result && typeof result.catch === 'function') {
        result.catch(() => undefined);
      }
    } catch {
      // Navegadores em aba comum ou iOS Safari não permitem lock programático.
    }
  }, []);

  return (
    <>
      <div
        role="alertdialog"
        aria-modal="true"
        aria-label="Modo vertical obrigatório"
        className="hidden [@media(orientation:landscape)_and_(max-height:500px)]:flex fixed inset-0 z-[100] bg-telemetry-base/95 backdrop-blur-md flex-col items-center justify-center gap-3 p-6 text-center text-telemetry-text-primary"
      >
        <div className="w-12 h-16 rounded-xl border-2 border-telemetry-volt flex items-center justify-center text-2xl animate-pulse">
          📱
        </div>
        <h2 className="text-base font-bold tracking-tight">Use no modo vertical</h2>
        <p className="text-xs text-telemetry-text-muted max-w-xs">
          A tela de anotação funciona somente na posição vertical (retrato). Gire o aparelho para continuar.
        </p>
      </div>

      <div className="flex-1 min-h-0 flex flex-col w-full max-w-md mx-auto [@media(orientation:landscape)_and_(max-height:500px)]:hidden">
        {children}
      </div>
    </>
  );
}
