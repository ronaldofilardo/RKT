interface ChangeServerModalFooterProps {
  isDoubles: boolean;
  isSubmitting: boolean;
  onClose: () => void;
  onConfirmSingles?: () => void;
  canConfirmDoubles?: boolean;
  onConfirmDoubles?: () => void;
}

export function ChangeServerModalFooter({
  isDoubles,
  isSubmitting,
  onClose,
  onConfirmSingles,
  canConfirmDoubles = false,
  onConfirmDoubles,
}: ChangeServerModalFooterProps) {
  if (!isDoubles) {
    return (
      <div className="flex gap-2 pt-2">
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          className="flex-1 py-2.5 px-4 rounded-xl border border-telemetry-border/10 text-xs font-semibold text-telemetry-text-muted hover:bg-telemetry-elevated transition-colors cursor-pointer disabled:opacity-50"
        >
          Cancelar
        </button>
        <button
          type="button"
          onClick={onConfirmSingles ?? onClose}
          disabled={isSubmitting}
          aria-busy={isSubmitting}
          className="flex-1 py-2.5 px-4 rounded-xl bg-telemetry-volt text-telemetry-base text-xs font-bold hover:brightness-110 active:scale-[0.98] transition-colors shadow-md shadow-telemetry-volt/20 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? 'Salvando...' : 'Confirmar troca'}
        </button>
      </div>
    );
  }

  return (
    <div className="flex gap-2 pt-2">
      <button
        type="button"
        onClick={onClose}
        disabled={isSubmitting}
        className="flex-1 py-2.5 px-4 rounded-xl border border-telemetry-border/10 text-xs font-semibold text-telemetry-text-muted hover:bg-telemetry-elevated transition-colors cursor-pointer disabled:opacity-50"
      >
        Cancelar
      </button>
      <button
        type="button"
        onClick={onConfirmDoubles}
        disabled={isSubmitting || !canConfirmDoubles}
        aria-busy={isSubmitting}
        className="flex-1 py-2.5 px-4 rounded-xl bg-telemetry-volt text-telemetry-base text-xs font-bold hover:brightness-110 active:scale-[0.98] transition-colors shadow-md shadow-telemetry-volt/20 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSubmitting ? 'Salvando...' : 'Confirmar'}
      </button>
    </div>
  );
}