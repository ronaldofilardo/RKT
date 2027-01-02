'use client';

import React from 'react';

type CourtType = 'CLAY' | 'HARD' | 'GRASS' | string;

const COURT_COLORS: Record<string, { bg: string }> = {
  CLAY: { bg: 'rgb(var(--telemetry-court-clay))' },
  GRASS: { bg: 'rgb(var(--telemetry-court-grass))' },
  HARD: { bg: 'rgb(var(--telemetry-court-hard))' },
  default: { bg: 'rgb(var(--telemetry-court-hard))' },
};

export default function CourtBackground({ courtType = 'HARD' }: { courtType?: CourtType }) {
  const colors = COURT_COLORS[courtType] ?? COURT_COLORS.default;

  return (
    <div
      className="absolute inset-0 pointer-events-none overflow-hidden opacity-85"
      aria-hidden="true"
      style={{ backgroundColor: colors.bg }}
    >
      {/* Vigneta sutil para contraste dos cartões */}
      <div
        className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/35"
        aria-hidden="true"
      />

      {/* Linhas da quadra em retrato */}
      <div className="absolute inset-3 border-2 border-telemetry-border/65 rounded-sm">
        {/* Rede horizontal */}
        <div className="absolute inset-x-0 top-1/2 h-0.5 bg-white/75 -translate-y-1/2" />
        {/* Linha central de saque */}
        <div className="absolute inset-y-1/4 left-1/2 w-0.5 bg-white/65 -translate-x-1/2" />
        {/* Áreas de saque superior e inferior */}
        <div className="absolute inset-x-0 top-1/4 h-1/2 border-y-2 border-telemetry-border/65" />
      </div>
    </div>
  );
}