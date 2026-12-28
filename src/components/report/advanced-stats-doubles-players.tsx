'use client';

import type { ReportData } from '@/app/match/[id]/report/report.types';
import { Section } from './advanced-stats-primitives';
import { usePlayerColors } from '@/components/ui/player-color.context';
import { computeDoublesPlayerStats, type DoublesPlayerMetrics } from '@/core/report/doubles-player-stats.logic';

export function DoublesPlayerBreakdownSection({ report }: { report?: ReportData }) {
  const colors = usePlayerColors();
  if (!report || report.matchType !== 'DOUBLES') return null;

  const points = report.timelinePoints;
  const players: Array<{ player: { id: string; name: string }; team: 'PLAYER_1' | 'PLAYER_2' }> = [];

  if (report.player1) players.push({ player: report.player1, team: 'PLAYER_1' });
  if (report.player1Partner) players.push({ player: report.player1Partner, team: 'PLAYER_1' });
  if (report.player2) players.push({ player: report.player2, team: 'PLAYER_2' });
  if (report.player2Partner) players.push({ player: report.player2Partner, team: 'PLAYER_2' });

  const metrics: DoublesPlayerMetrics[] = players.map(p =>
    computeDoublesPlayerStats(points, p.player, p.team),
  );

  return (
    <Section title="Estatísticas Individuais por Jogador (Duplas)">
      <div className="space-y-4">
        {metrics.map(m => {
          const playerClass = m.team === 'PLAYER_1' ? colors.p1 : colors.p2;
          return (
            <div key={m.playerId} className="bg-telemetry-elevated/60 rounded-lg p-3 text-xs border border-telemetry-border/10">
              <div className="flex justify-between items-center mb-2 pb-1.5 border-b border-telemetry-border/15 font-bold">
                <span className={playerClass}>
                  {m.playerName}
                </span>
                <span className="text-telemetry-text-muted text-[11px] font-medium">
                  {m.team === 'PLAYER_1' ? 'Dupla 1' : 'Dupla 2'}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-telemetry-text-muted font-sans tabular-nums">
                <div>
                  <span className="text-[11px] block text-telemetry-text-muted/80">Saque (Aces/DF)</span>
                  <span className={`font-bold ${playerClass}`}>{m.aces}</span> aces /{' '}
                  <span className="text-telemetry-error">{m.doubleFaults}</span> df
                </div>
                <div>
                  <span className="text-[11px] block text-telemetry-text-muted/80">Winners / Erros</span>
                  <span className={`font-bold ${playerClass}`}>{m.winners}</span> W /{' '}
                  <span className="text-telemetry-error">{m.unforcedErrors}</span> ENF
                </div>
                <div>
                  <span className="text-[11px] block text-telemetry-text-muted/80">Pontos de Rede</span>
                  <span className={`font-bold ${playerClass}`}>{m.netPointsWon}</span> pts
                </div>
                <div>
                  <span className="text-[11px] block text-telemetry-text-muted/80">Pts Ganhos (Lado)</span>
                  <span className={playerClass}>{m.deuceSidePointsWon}</span> Ig. /{' '}
                  <span className={playerClass}>{m.adSidePointsWon}</span> Vant.
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Section>
  );
}