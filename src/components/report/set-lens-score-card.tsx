import type { SetBreakdown } from '@/core/report/compute-stats';

interface SetLensScoreCardProps {
  setBreakdown: SetBreakdown;
  player1Name: string;
  player2Name: string;
  winner: 'p1' | 'p2' | null;
}

function renderPartialScore(sb: SetBreakdown, side: 'p1' | 'p2') {
  if (sb.isMatchTiebreak) {
    return side === 'p1' ? (sb.tiebreakP1 ?? sb.p1Points) : (sb.tiebreakP2 ?? sb.p2Points);
  }
  const games = side === 'p1' ? sb.p1Games : sb.p2Games;
  const tb = side === 'p1' ? sb.tiebreakP1 : sb.tiebreakP2;
  const hasTb = sb.isTiebreak && sb.tiebreakP1 != null && sb.tiebreakP2 != null;
  return (
    <>
      {games}
      {hasTb && <sup className="text-[10px] ml-0.5 text-telemetry-text-muted">{tb}</sup>}
    </>
  );
}

/** Mostrador compacto de um único set (ou MTB) no padrão visual do ScoreboardCard. */
export function SetLensScoreCard({ setBreakdown, player1Name, player2Name, winner }: SetLensScoreCardProps) {
  const colLabel = setBreakdown.isMatchTiebreak ? 'MTB' : `Set ${setBreakdown.setNumber}`;

  return (
    <div data-testid="set-winner-highlight" className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div className="rounded-xl border border-telemetry-border/10 shadow-md bg-telemetry-card overflow-hidden w-full max-w-sm">
        <table className="w-full table-fixed border-collapse">
          <thead>
            <tr className="text-[10px] font-sans font-medium uppercase tracking-wider text-telemetry-text-muted">
              <th scope="col" className="text-left py-1 px-2.5 bg-telemetry-elevated border-b border-telemetry-border/10">Jogador</th>
              <th scope="col" aria-label="Vencedor" className="w-7 bg-telemetry-elevated border-l border-b border-telemetry-border/10" />
              <th scope="col" className="text-center px-2 py-1 w-16 bg-telemetry-elevated border-l border-b border-telemetry-border/10 font-bold text-telemetry-score-accent">
                {colLabel}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr className="text-xs">
              <td className="text-left py-1 px-2.5 font-bold truncate bg-telemetry-card text-telemetry-text-primary border-b border-telemetry-border/10">
                {player1Name}
              </td>
              <td className="text-center py-1 bg-telemetry-card border-l border-b border-telemetry-border/10">
                {winner === 'p1' && <span className="text-telemetry-volt font-bold text-sm" aria-label="Vencedor">✓</span>}
              </td>
              <td className={`text-center px-2 py-1 text-sm font-sans font-bold tabular-nums border-l border-b border-telemetry-border/10 ${winner === 'p1' ? 'text-telemetry-volt' : 'text-telemetry-text-primary'}`}>
                {renderPartialScore(setBreakdown, 'p1')}
              </td>
            </tr>
            <tr className="text-xs">
              <td className="text-left py-1 px-2.5 font-bold truncate bg-telemetry-card text-telemetry-text-primary">
                {player2Name}
              </td>
              <td className="text-center py-1 bg-telemetry-card border-l border-telemetry-border/10">
                {winner === 'p2' && <span className="text-telemetry-volt font-bold text-sm" aria-label="Vencedor">✓</span>}
              </td>
              <td className={`text-center px-2 py-1 text-sm font-sans font-bold tabular-nums border-l border-telemetry-border/10 ${winner === 'p2' ? 'text-telemetry-volt' : 'text-telemetry-text-primary'}`}>
                {renderPartialScore(setBreakdown, 'p2')}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      {setBreakdown.duration != null && (
        <div className="text-xs text-telemetry-text-muted font-sans tabular-nums">
          ⏱️ {setBreakdown.duration} min
        </div>
      )}
    </div>
  );
}
