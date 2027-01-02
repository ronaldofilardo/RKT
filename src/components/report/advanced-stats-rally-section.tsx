'use client';

import { PlayerColumnHeader, Section, StatRow, type AdvancedStatsSectionProps } from './advanced-stats-primitives';
import { usePlayerColors } from '@/components/ui/player-color.context';

export function RallySection({ stats, player1Name, player2Name }: AdvancedStatsSectionProps) {
  const colors = usePlayerColors();
  const { shots } = stats;
  const dist = shots.player1.rallyLengthDistribution;
  const avgP1 = shots.player1.rallyAvgLength.toFixed(1);
  const avgP2 = shots.player2.rallyAvgLength.toFixed(1);
  const r1 = shots.player1.rallyWonByCategory;
  const r2 = shots.player2.rallyWonByCategory;

  return (
    <Section title="4. Rally">
      <div className="grid grid-cols-3 gap-2 text-center text-xs">
        <div className="bg-telemetry-blue/10 rounded-lg p-2.5">
          <div className="font-bold text-lg text-telemetry-blue">{dist.short}</div>
          <div className="text-telemetry-text-muted mt-0.5">Curtos (1-4)</div>
        </div>
        <div className="bg-telemetry-alert/10 rounded-lg p-2.5">
          <div className="font-bold text-lg text-telemetry-alert">{dist.medium}</div>
          <div className="text-telemetry-text-muted mt-0.5">Médios (5-8)</div>
        </div>
        <div className="bg-telemetry-error/10 rounded-lg p-2.5">
          <div className="font-bold text-lg text-telemetry-error">{dist.long}</div>
          <div className="text-telemetry-text-muted mt-0.5">Longos (9+)</div>
        </div>
      </div>
      <div className="text-center text-xs text-telemetry-text-muted mt-3 pt-2 border-t border-telemetry-border/10">
        Duração média por ponto:{' '}
        <span className={`font-sans tabular-nums font-semibold ${colors.p1}`}>{player1Name}: {avgP1}</span>
        <span className="text-white/30 mx-2">&bull;</span>
        <span className={`font-sans tabular-nums font-semibold ${colors.p2}`}>{player2Name}: {avgP2}</span>
      </div>
      {r1 && r2 && (
        <div className="mt-3 pt-3 border-t border-telemetry-border/10">
          <div className="text-xs font-semibold text-telemetry-text-primary mb-2">Resumo Geral por Duração (Ganhos / Total)</div>
          <PlayerColumnHeader player1Name={player1Name} player2Name={player2Name} />
          <StatRow label="Rally Curto (1-4)" p1={`${r1.shortWon}/${r1.shortTotal}`} p2={`${r2.shortWon}/${r2.shortTotal}`} />
          <StatRow label="Rally Médio (5-8)" p1={`${r1.mediumWon}/${r1.mediumTotal}`} p2={`${r2.mediumWon}/${r2.mediumTotal}`} />
          <StatRow label="Rally Longo (9+)" p1={`${r1.longWon}/${r1.longTotal}`} p2={`${r2.longWon}/${r2.longTotal}`} />
        </div>
      )}
    </Section>
  );
}
