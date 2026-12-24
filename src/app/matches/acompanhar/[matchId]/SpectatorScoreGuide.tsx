'use client';

import React from 'react';

/** Mini-guia de placar exibido sob demanda (1 toque) apenas para convidados via link. */
export function SpectatorScoreGuide({ onClose }: { onClose: () => void }) {
  return (
    <div
      data-testid="guest-score-guide"
      role="region"
      aria-label="Como ler o placar"
      className="shrink-0 mx-3 mt-2 rounded-lg border border-telemetry-volt/30 bg-telemetry-base/90 px-3 py-2 text-[11px] leading-relaxed text-telemetry-text-primary space-y-1"
    >
      <div className="flex items-center justify-between">
        <span className="font-semibold text-telemetry-volt">Como ler o placar</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar guia do placar"
          className="px-1.5 py-0.5 rounded text-[10px] text-telemetry-text-muted hover:text-telemetry-text-primary hover:bg-telemetry-elevated/60"
        >
          Fechar
        </button>
      </div>
      <p className="m-0"><strong>0 · 15 · 30 · 40 · Game:</strong> 4 pontos vencem o game (2 de diferença com vantagem).</p>
      <p className="m-0"><strong>Vantagem (AD):</strong> após 40–40, quem fizer 2 pontos seguidos vence o game.</p>
      <p className="m-0"><strong>Break Point (BP):</strong> chance de quem recebe o saque vencer o game do adversário.</p>
      <p className="m-0"><strong>Tie-break:</strong> desempate em 6–6 no set (vence quem fizer 7 pontos, com 2 de diferença).</p>
    </div>
  );
}
