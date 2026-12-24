'use client';

import React from 'react';

interface Props {
  isActive: boolean;
  onToggle: () => void;
}

/**
 * Toggle visual discreto no rodapé para ativar/desativar balões explicativos
 * sobre as siglas de cada ponto (ex.: ENF → Erro não forçado).
 */
export function SpectatorLegendToggle({ isActive, onToggle }: Props) {
  return (
    <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-telemetry-elevated/40 border border-telemetry-border/20 text-xs text-telemetry-text-muted select-none">
      <div className="flex items-center gap-2">
        <svg
          className={`w-4 h-4 transition-colors ${isActive ? 'text-telemetry-volt' : 'text-telemetry-text-muted'}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.75}
            d="M13 16h-1v-4h-1m1-4h.01M12 20a8 8 0 100-16 8 8 0 000 16z"
          />
        </svg>
        <span className="font-medium text-telemetry-text-primary">
          {isActive ? 'Dicas nas siglas ativas' : 'Dicas nas siglas desativadas'}
        </span>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={isActive}
        aria-label="Alternar dicas nas siglas"
        onClick={onToggle}
        className={`relative inline-flex h-5 !min-h-0 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-volt ${
          isActive ? 'bg-telemetry-volt' : 'bg-telemetry-active'
        }`}
        title={isActive ? 'Clique para ocultar o significado ao passar o mouse' : 'Clique para mostrar o significado ao passar o mouse'}
      >
        <span
          className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
            isActive ? 'translate-x-4 bg-zinc-900' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}
