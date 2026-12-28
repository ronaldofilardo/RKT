"use client";

import type { ScoringPlayAreaProps } from "./scoring-play-area.types";

type FinishedBannerProps = {
  winner: ScoringPlayAreaProps["winner"];
  match: ScoringPlayAreaProps["match"];
  scoreState: ScoringPlayAreaProps["scoreState"];
  canUndo?: boolean;
  onUndoLastPoint?: () => void;
  onNavigateReport: () => void;
  onRegisterAndExit: () => void;
};

export function ScoringFinishedBanner({
  winner,
  match,
  scoreState,
  canUndo,
  onUndoLastPoint,
  onNavigateReport,
  onRegisterAndExit,
}: FinishedBannerProps) {
  return (
    <div className="mt-2 sm:mt-3 bg-telemetry-alert/15 border-2 border-telemetry-alert rounded-2xl p-3 sm:p-5 text-center relative z-10 mx-0">
      <span className="text-2xl sm:text-4xl" aria-hidden="true">🏆</span>
      <h2 className="text-base sm:text-xl font-black text-telemetry-text-primary mt-1 sm:mt-2">
        Partida encerrada!
      </h2>
      <p className="text-sm sm:text-lg font-bold text-telemetry-alert-light mt-0.5 sm:mt-1">
        Vencedor:{" "}
        {winner === "player1" ? match.player1.name : match.player2.name}
      </p>
      <p className="text-[11px] sm:text-sm text-telemetry-text-muted mt-0.5 sm:mt-1">
        {scoreState?.setsWon.player1} x {scoreState?.setsWon.player2} sets
      </p>
      <div className="flex flex-wrap gap-2 sm:gap-3 mt-2 sm:mt-4 justify-center">
        {canUndo && onUndoLastPoint && (
          <button
            type="button"
            onClick={onUndoLastPoint}
            className="flex-1 sm:flex-none px-3 sm:px-5 py-2.5 sm:py-2 bg-telemetry-elevated hover:bg-telemetry-active text-telemetry-text-primary font-bold rounded-xl text-[11px] sm:text-sm border border-telemetry-border/20 min-h-[44px]"
          >
            ↩ Desfazer último ponto
          </button>
        )}
        <button
          type="button"
          onClick={onNavigateReport}
          className="flex-1 sm:flex-none px-3 sm:px-5 py-2.5 sm:py-2 bg-telemetry-volt hover:opacity-90 text-telemetry-base font-bold rounded-xl text-[11px] sm:text-sm min-h-[44px]"
        >
          Ver relatório
        </button>
        <button
          type="button"
          onClick={onRegisterAndExit}
          className="flex-1 sm:flex-none px-3 sm:px-5 py-2.5 sm:py-2 bg-telemetry-elevated hover:bg-telemetry-active text-telemetry-text-primary font-bold rounded-xl text-[11px] sm:text-sm border border-telemetry-border/20 min-h-[44px]"
        >
          Salvar e sair
        </button>
      </div>
    </div>
  );
}
