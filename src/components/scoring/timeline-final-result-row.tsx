'use client';

import type { TimelinePoint } from '@/core/scoring/types';
import { getSetResults } from './timeline-set-results';
import type { TimelineDoublesConfig } from './timeline-row.logic';

interface FinalResultRowProps {
  points: TimelinePoint[];
  scoreState?: unknown;
  player1Name: string;
  player2Name: string;
  doubles?: TimelineDoublesConfig;
  hideGamesColumn?: boolean;
}

function resolveWinnerLabel(
  winner: 'PLAYER_1' | 'PLAYER_2' | null,
  player1Name: string,
  player2Name: string,
  doubles?: TimelineDoublesConfig,
): string {
  if (!winner) return 'Empate';
  if (winner === 'PLAYER_1') {
    return doubles?.player1PartnerName
      ? `Dupla 1 (${player1Name} / ${doubles.player1PartnerName})`
      : `Jogador 1 (${player1Name})`;
  }
  return doubles?.player2PartnerName
    ? `Dupla 2 (${player2Name} / ${doubles.player2PartnerName})`
    : `Jogador 2 (${player2Name})`;
}

export function FinalResultRow({
  points,
  scoreState,
  player1Name,
  player2Name,
  doubles,
  hideGamesColumn,
}: FinalResultRowProps) {
  const setResults = getSetResults(points, scoreState);

  let p1SetsWon = 0;
  let p2SetsWon = 0;
  for (const sr of setResults) {
    if (sr.p1 > sr.p2) p1SetsWon++;
    else if (sr.p2 > sr.p1) p2SetsWon++;
  }
  const winner = p1SetsWon > p2SetsWon ? 'PLAYER_1' : p2SetsWon > p1SetsWon ? 'PLAYER_2' : null;
  const winnerLabel = resolveWinnerLabel(winner, player1Name, player2Name, doubles);

  const placar = setResults
    .map((sr) => {
      const tb = sr.tiebreak ? `(${sr.tiebreak.p1}x${sr.tiebreak.p2})` : '';
      return `${sr.p1}/${sr.p2}${tb}`;
    })
    .join(' - ');

  return (
    <tr className="bg-telemetry-elevated border-t border-telemetry-border/10 font-bold">
      <td colSpan={3} className="px-1.5 py-2 text-xs text-telemetry-text-primary sticky left-0 bg-telemetry-elevated z-10 border-r border-telemetry-border/10 text-right pr-3">
        Resultado Final
      </td>
      <td
        colSpan={hideGamesColumn ? 1 : 2}
        className="px-1.5 py-2 text-xs border-r border-telemetry-border/10 font-sans tabular-nums"
        aria-label={`Vencedor: ${winnerLabel}. Placar: ${placar}`}
      >
        <div className="flex flex-col leading-tight">
          <span className="font-semibold text-telemetry-text-primary">Vencedor – {winnerLabel}</span>
          <span className="text-telemetry-text-muted text-xs mt-1 block">Placar: {placar}</span>
        </div>
      </td>
      <td colSpan={20} aria-hidden="true" />
    </tr>
  );
}
