import React from 'react';
import type { SpectatorCorrectionAlert } from '@/core/spectate';

export function SpectatorCorrectionBanner({
  alert,
  onDismiss,
}: {
  alert: SpectatorCorrectionAlert | null;
  onDismiss: () => void;
}) {
  if (!alert) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-start justify-between gap-2 p-3 rounded-xl bg-telemetry-alert/15 border border-telemetry-alert/30 text-telemetry-alert-light text-xs shadow-sm transition-colors animate-fadeIn"
    >
      <div className="flex items-start gap-2">
        <span className="text-base">⚠️</span>
        <div className="flex flex-col gap-0.5">
          <span className="font-medium">{alert.message}</span>
          {alert.from && alert.to && (
            <>
              <span className="font-sans tabular-nums text-xs">Antes: {alert.from}</span>
              <span className="font-sans tabular-nums text-xs">Agora: {alert.to}</span>
              <span className="text-xs text-telemetry-alert-light/80">Os pontos entre esses placares não foram anotados.</span>
            </>
          )}
        </div>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Fechar aviso de correção"
        className="px-2 py-1 text-xs rounded bg-telemetry-alert/20 hover:bg-telemetry-alert/30 font-semibold transition-colors"
      >
        Entendi
      </button>
    </div>
  );
}

