'use client';

interface SetSummaryFooterProps {
  isMatchFinished: boolean;
  onViewReport?: () => void;
  onResumeMatch?: () => void;
  isLastCompletedSet: boolean;
  nextSetNumber: number;
  onClose: () => void;
  onOpenDoublesArrangement?: () => void;
  isMatchTiebreakFormat?: boolean;
}

/** Rodapé do modal: concluir/ver relatório quando finalizado, ou fechar/retomar. */
export function SetSummaryFooter({
  isMatchFinished,
  onViewReport,
  onResumeMatch,
  isLastCompletedSet,
  nextSetNumber,
  onClose,
  onOpenDoublesArrangement,
  isMatchTiebreakFormat = false,
}: SetSummaryFooterProps) {
  const nextButtonText = onResumeMatch
    ? 'Partida →'
    : isMatchTiebreakFormat
      ? 'Continuar Anotação'
      : isLastCompletedSet
        ? `Prosseguir para o Set ${nextSetNumber} →`
        : 'Continuar Anotação';

  return (
    <div className="px-5 py-3.5 border-t border-telemetry-border/10 bg-telemetry-elevated flex flex-col sm:flex-row items-center justify-between gap-2">
      {isMatchFinished ? (
        <>
          {onViewReport && (
            <button
              type="button"
              onClick={onViewReport}
              className="w-full sm:w-auto px-4 py-2 rounded-xl bg-telemetry-elevated border border-telemetry-border/20 text-telemetry-text-primary hover:bg-telemetry-elevated/70 text-xs font-semibold transition-colors"
            >
              Ver Relatório Completo
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-telemetry-volt text-telemetry-base font-bold text-xs hover:opacity-90 transition-opacity"
          >
            Concluir Anotação
          </button>
        </>
      ) : (
        <>
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2 rounded-xl text-telemetry-text-muted hover:text-telemetry-text-primary hover:bg-telemetry-elevated/70 text-xs font-semibold transition-colors"
          >
            Fechar
          </button>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            {onOpenDoublesArrangement && (
              <button
                type="button"
                onClick={onOpenDoublesArrangement}
                className="w-full sm:w-auto px-3.5 py-2 rounded-xl bg-telemetry-blue/15 border border-telemetry-blue/40 text-telemetry-blue-light hover:bg-telemetry-blue/25 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
              >
                👥 Ajustar Formação
              </button>
            )}
            <button
              type="button"
              onClick={onResumeMatch ?? onClose}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-telemetry-volt text-telemetry-base font-bold text-xs hover:opacity-90 shadow-lg shadow-telemetry-volt/20 transition-colors flex items-center justify-center gap-1.5"
            >
              {nextButtonText}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
