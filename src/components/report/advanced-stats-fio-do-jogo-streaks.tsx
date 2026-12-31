'use client';

import type { MomentumStats } from '@/core/report/compute-stats';
import { usePlayerColors } from '@/components/ui/player-color.context';

interface FioDoJogoStreaksTableProps {
  momentum: MomentumStats;
  player1Name: string;
  player2Name: string;
}

export function FioDoJogoStreaksTable({ momentum, player1Name, player2Name }: FioDoJogoStreaksTableProps) {
  const colors = usePlayerColors();

  return (
    <div className="mt-4 pt-3 border-t border-telemetry-border/15">
      <div className="text-xs font-semibold text-telemetry-text-primary mb-2">Sequências por jogador</div>
      <table className="w-full text-xs border-collapse border border-telemetry-border/15 rounded-lg">
        <thead>
          <tr className="bg-telemetry-elevated border-b border-telemetry-border/15">
            <th className="text-left py-2 px-2 font-bold text-telemetry-text-primary">Sequência</th>
            <th className={`text-center py-2 px-2 font-bold ${colors.p1}`}>{player1Name}</th>
            <th className={`text-center py-2 px-2 font-bold ${colors.p2}`}>{player2Name}</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-b border-telemetry-border/10">
            <td className="py-2 px-2 text-telemetry-text-muted">2 pontos ganhos seguidos</td>
            <td className={`text-center py-2 px-2 font-sans tabular-nums font-bold ${colors.p1}`}>{momentum.streakCountP1.len2}</td>
            <td className={`text-center py-2 px-2 font-sans tabular-nums font-bold ${colors.p2}`}>{momentum.streakCountP2.len2}</td>
          </tr>
          <tr className="border-b border-telemetry-border/10">
            <td className="py-2 px-2 text-telemetry-text-muted">3 pontos ganhos seguidos</td>
            <td className={`text-center py-2 px-2 font-sans tabular-nums font-bold ${colors.p1}`}>{momentum.streakCountP1.len3}</td>
            <td className={`text-center py-2 px-2 font-sans tabular-nums font-bold ${colors.p2}`}>{momentum.streakCountP2.len3}</td>
          </tr>
          <tr>
            <td className="py-2 px-2 text-telemetry-text-muted">4+ pontos ganhos seguidos</td>
            <td className={`text-center py-2 px-2 font-sans tabular-nums font-bold ${colors.p1}`}>{momentum.streakCountP1.len4Plus}</td>
            <td className={`text-center py-2 px-2 font-sans tabular-nums font-bold ${colors.p2}`}>{momentum.streakCountP2.len4Plus}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
