'use client';

interface ModalActionsProps {
  canConfirm: boolean;
  noteText: string;
  hasNoteAudio?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  onOpenNotes: () => void;
}

export function ModalActions({
  canConfirm,
  noteText,
  hasNoteAudio,
  onConfirm,
  onCancel,
  onOpenNotes,
}: ModalActionsProps) {
  return (
    <div className="px-5 py-4 border-t border-telemetry-border/10 flex flex-col gap-2 bg-black/15">
      <button
        onClick={onOpenNotes}
        className="w-full py-2 rounded-xl font-bold text-sm bg-transparent text-telemetry-text-muted border border-telemetry-border/15 hover:bg-telemetry-elevated/50 hover:text-telemetry-text-primary transition-colors flex items-center justify-center gap-2"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
        </svg>
        Observações
        {(noteText.trim() || hasNoteAudio) && <span className="text-telemetry-blue-light">📝</span>}
      </button>
      <button
        onClick={onConfirm}
        disabled={!canConfirm}
        className={`w-full py-2.5 rounded-xl font-bold transition-colors text-sm ${
          canConfirm
            ? 'bg-telemetry-blue hover:bg-telemetry-blue/90 text-white shadow-lg shadow-telemetry-blue/20'
            : 'bg-telemetry-blue/25 text-telemetry-text-muted cursor-not-allowed'
        }`}
      >
        Confirmar Ponto
      </button>
      <button
        onClick={onCancel}
        className="w-full py-2.5 rounded-xl font-bold text-sm bg-transparent text-telemetry-error border-2 border-telemetry-error/60 hover:bg-telemetry-error/10 hover:border-telemetry-error transition-colors"
      >
        Cancelar
      </button>
    </div>
  );
}