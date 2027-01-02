interface DoublesConfirmButtonProps {
  startingMatch: boolean;
  onConfirm: () => void;
  onCancel?: () => void;
}

export function DoublesConfirmButton({
  startingMatch,
  onConfirm,
  onCancel,
}: DoublesConfirmButtonProps) {
  return (
    <div className="flex gap-2.5">
      {onCancel && (
        <button
          type="button"
          onClick={onCancel}
          disabled={startingMatch}
          className="px-4 py-3.5 rounded-xl border border-telemetry-border/10 bg-telemetry-elevated/40 hover:bg-telemetry-elevated/70 text-telemetry-text-muted font-semibold text-sm transition-colors disabled:opacity-50"
        >
          Cancelar
        </button>
      )}
      <button
        type="button"
        onClick={onConfirm}
        disabled={startingMatch}
        aria-busy={startingMatch}
        className="flex-1 py-3.5 px-4 bg-telemetry-blue hover:opacity-90 disabled:opacity-50 text-white font-bold rounded-xl text-base transition-colors shadow-md active:scale-[0.99] flex items-center justify-center gap-2"
      >
        {startingMatch ? (
          <>
            <div className="animate-spin rounded-full h-4 w-4 border-2 border-telemetry-border/20 border-t-white" />
            <span>Iniciando Partida...</span>
          </>
        ) : (
          <span>Confirmar e Iniciar Partida</span>
        )}
      </button>
    </div>
  );
}
