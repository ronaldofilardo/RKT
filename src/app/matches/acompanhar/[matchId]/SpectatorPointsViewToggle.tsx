'use client';

import React from 'react';

export function SpectatorPointsViewToggle({
  viewMode,
  onChange,
}: {
  viewMode: 'ribbon' | 'list';
  onChange: (mode: 'ribbon' | 'list') => void;
}) {
  const cls = (active: boolean) =>
    `!min-h-0 px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
      active
        ? 'bg-telemetry-volt text-telemetry-base font-semibold'
        : 'text-telemetry-text-muted hover:text-telemetry-text-primary'
    }`;

  return (
    <div
      className="mr-3 inline-flex items-center gap-0.5 rounded-md border border-telemetry-border/20 bg-telemetry-base/60 p-0.5"
      role="group"
      aria-label="Modo de visualização dos pontos"
    >
      <button type="button" onClick={() => onChange('ribbon')} aria-pressed={viewMode === 'ribbon'} className={cls(viewMode === 'ribbon')}>
        Fita
      </button>
      <button type="button" onClick={() => onChange('list')} aria-pressed={viewMode === 'list'} className={cls(viewMode === 'list')}>
        Lista
      </button>
    </div>
  );
}
