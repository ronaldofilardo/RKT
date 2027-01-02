'use client';

import type { RallyTipo } from '@/core/scoring/rally.types';

interface WinnerInfoProps {
  winnerName: string;
  loserName?: string;
  tipo?: RallyTipo | null;
}

export function WinnerInfo({ winnerName, loserName, tipo }: WinnerInfoProps) {
  let title = 'Vencedor do Ponto';
  if (tipo === 'erro_forcado' || tipo === 'erro_nao_forcado') {
    title = `Como foi o erro de ${loserName || 'Adversário'}?`;
  } else if (tipo === 'winner') {
    title = `Como foi o winner de ${winnerName}?`;
  }

  return (
    <div className="pd-header px-4 py-2.5 sm:px-5 sm:py-3 border-b border-telemetry-border/10 bg-white/[0.04] flex items-center justify-between gap-2">
      <h2 className="font-bold text-white text-sm sm:text-base tracking-tight truncate" title={title}>
        {title}
      </h2>
    </div>
  );
}