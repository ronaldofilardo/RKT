interface NewAthleteModalFooterProps {
  submitting: boolean;
  canSubmit: boolean;
  onClose: () => void;
}

export function NewAthleteModalFooter({
  submitting,
  canSubmit,
  onClose,
}: NewAthleteModalFooterProps) {
  return (
    <div className="flex gap-3 pt-4">
      <button
        type="button"
        onClick={onClose}
        disabled={submitting}
        className="flex-1 bg-transparent border border-telemetry-border/10 text-telemetry-text-muted font-semibold py-2.5 rounded-lg hover:bg-telemetry-elevated hover:text-telemetry-text-primary disabled:opacity-50 transition-colors"
      >
        Cancelar
      </button>
      <button
        type="submit"
        disabled={!canSubmit}
        className="flex-1 bg-telemetry-blue text-white font-semibold py-2.5 rounded-lg hover:opacity-90 disabled:opacity-50 transition-colors shadow-[0_0_12px_rgba(37,99,235,0.3)]"
      >
        {submitting ? 'Salvando...' : 'Salvar Atleta'}
      </button>
    </div>
  );
}
