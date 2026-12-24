import React from 'react';

interface SpectatorCenterStatusProps {
  isFinished?: boolean;
  winner?: string | null;
  p1DisplayName: string;
  p2DisplayName: string;
  gamePoints?: { player1: string | number; player2: string | number; title?: string } | null;
  serverSide?: string | null;
}

export function SpectatorCenterStatus({
  isFinished,
  winner,
  p1DisplayName,
  p2DisplayName,
  gamePoints,
  serverSide,
}: SpectatorCenterStatusProps) {
  if (isFinished) {
    return (
      <>
        <p className="font-sans tabular-nums text-sm text-telemetry-text-muted">Final</p>
        {winner && (
          <p className="font-sans tabular-nums text-[11px] text-telemetry-volt">
            {winner === 'player1' ? p1DisplayName : p2DisplayName} venceu
          </p>
        )}
      </>
    );
  }
  if (!gamePoints) {
    return <p className="font-sans tabular-nums text-lg text-telemetry-text-muted">–</p>;
  }
  const p1Class = serverSide === 'player1' ? 'bg-telemetry-text-primary text-telemetry-base' : 'bg-telemetry-volt/20 text-telemetry-volt';
  const p2Class = serverSide === 'player2' ? 'bg-telemetry-volt text-telemetry-base' : 'bg-telemetry-volt/20 text-telemetry-volt';
  return (
    <div className="flex items-center justify-center gap-1.5">
      <span className={`px-2 py-0.5 rounded text-[11px] font-sans tabular-nums font-semibold ${p1Class}`}>{gamePoints.player1}</span>
      <span className="font-sans tabular-nums text-xs text-telemetry-text-muted">{gamePoints.title ?? 'Pts'}</span>
      <span className={`px-2 py-0.5 rounded text-[11px] font-sans tabular-nums font-semibold ${p2Class}`}>{gamePoints.player2}</span>
    </div>
  );
}
