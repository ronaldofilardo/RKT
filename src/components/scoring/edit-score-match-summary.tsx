interface MatchSummaryProps {
  playerNames: { p1: string; p2: string };
  p1SetsWon: number;
  p2SetsWon: number;
  setsToWin: number;
}

export function MatchSummary({ playerNames, p1SetsWon, p2SetsWon, setsToWin }: MatchSummaryProps) {
  const matchEnded = p1SetsWon >= setsToWin || p2SetsWon >= setsToWin;
  if (!matchEnded) return null;

  const winner = p1SetsWon >= setsToWin ? playerNames.p1 : playerNames.p2;

  return (
    <div className="flex justify-center pt-1">
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-telemetry-volt/15 text-telemetry-volt border border-telemetry-volt/30">
        <span>🏆</span>
        <span>{winner} venceu a partida</span>
      </span>
    </div>
  );
}
