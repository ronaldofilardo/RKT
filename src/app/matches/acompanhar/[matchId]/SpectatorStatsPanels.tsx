'use client';

import React from 'react';
import type { SpectatorSideStats } from '@/core/spectate/spectator-stats';

function StatRow({ left, label, right }: { left: React.ReactNode; label: string; right: React.ReactNode }) {
  return (
    <div className="flex justify-between font-sans tabular-nums">
      <span>{left}</span>
      <span className="font-sans text-telemetry-text-muted">{label}</span>
      <span>{right}</span>
    </div>
  );
}

export function SpectatorSummaryPanel({
  side1Label,
  side2Label,
  s1,
  s2,
}: {
  side1Label: string;
  side2Label: string;
  s1: SpectatorSideStats;
  s2: SpectatorSideStats;
}) {
  return (
    <div className="mx-3 bg-telemetry-base/60 border border-telemetry-border/10 rounded-xl p-3 text-xs space-y-2">
      <div className="flex justify-between text-telemetry-text-muted pb-1 border-b border-telemetry-border/10">
        <span>{side1Label}</span>
        <span>Métrica</span>
        <span>{side2Label}</span>
      </div>
      <StatRow left={s1.points} label="Total de Pontos" right={s2.points} />
      <StatRow left={s1.winners} label="Winners" right={s2.winners} />
    </div>
  );
}

export function SpectatorStatsPanel({
  side1Label,
  side2Label,
  s1,
  s2,
}: {
  side1Label: string;
  side2Label: string;
  s1: SpectatorSideStats;
  s2: SpectatorSideStats;
}) {
  return (
    <div className="mx-3 bg-telemetry-base/60 border border-telemetry-border/10 rounded-xl p-3 text-xs space-y-2">
      <div className="flex justify-between text-telemetry-text-muted pb-1 border-b border-telemetry-border/10">
        <span>{side1Label}</span>
        <span>Golpe</span>
        <span>{side2Label}</span>
      </div>
      <StatRow left={s1.aces} label="Aces" right={s2.aces} />
      <StatRow left={s1.doubleFaults} label="Duplas Faltas" right={s2.doubleFaults} />
      <StatRow
        left={`${s1.breakPointsWon}/${s1.breakPointsTotal}`}
        label="Break Points"
        right={`${s2.breakPointsWon}/${s2.breakPointsTotal}`}
      />
      <StatRow left={s1.forcedErrors} label="Erros Forçados" right={s2.forcedErrors} />
      <StatRow left={s1.unforcedErrors} label="Erros Não Forçados" right={s2.unforcedErrors} />
    </div>
  );
}
