'use client';

import type { useNotesModal } from '@/hooks/useNotesModal';
import { CommentSubmittingOverlay, CommentTextInput } from './comment-modal-views';
import { CommentVoiceRecorderView } from './comment-voice-recorder';
import { CommentModeTabs } from './comment-mode-tabs';

interface CommentModalBodyProps {
  title: string;
  isSubmitting: boolean;
  notes: ReturnType<typeof useNotesModal>;
  textareaRef: React.RefObject<HTMLTextAreaElement>;
  onSave: () => void;
  onClose: () => void;
}

/** Diálogo do modal: overlay, título, abas texto/voz, conteúdo e botões de ação. */
export function CommentModalBody({
  title,
  isSubmitting,
  notes,
  textareaRef,
  onSave,
  onClose,
}: CommentModalBodyProps) {
  return (
    <div
      className="relative bg-telemetry-elevated rounded-[20px] p-6 mx-4 w-[clamp(280px,80vw,420px)] shadow-2xl border border-white/10 overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      tabIndex={-1}
    >
      {isSubmitting && <CommentSubmittingOverlay />}

      <h3 className="text-telemetry-text-primary font-bold text-center text-lg mb-1">{title}</h3>
      <p className="text-telemetry-text-muted text-center text-sm mb-4">Registe um comentário sobre a partida</p>

      <CommentModeTabs mode={notes.mode} onChange={notes.setMode} />

      {notes.mode === 'text' ? (
        <CommentTextInput
          textareaRef={textareaRef}
          text={notes.text}
          maxChars={notes.maxChars}
          onChange={notes.setText}
        />
      ) : (
        <CommentVoiceRecorderView recorder={notes.voiceRecorder} />
      )}

      <div className="flex flex-col gap-2 mt-4">
        <button
          onClick={onSave}
          disabled={!notes.canSubmit || isSubmitting}
          className={`w-full py-2.5 rounded-xl font-bold transition-colors text-sm ${
            notes.canSubmit && !isSubmitting
              ? 'bg-telemetry-blue hover:opacity-90 text-white'
              : 'bg-telemetry-blue/20 text-telemetry-text-muted cursor-not-allowed'
          }`}
        >
          {isSubmitting ? 'Enviando...' : 'Enviar Comentário'}
        </button>
        <button
          onClick={onClose}
          disabled={isSubmitting}
          className={`w-full py-2.5 rounded-xl bg-transparent font-bold border border-telemetry-border/20 transition-colors text-sm ${
            isSubmitting
              ? 'text-telemetry-text-muted border-telemetry-border/10 cursor-not-allowed'
              : 'text-telemetry-text-muted hover:bg-telemetry-elevated hover:text-telemetry-text-primary'
          }`}
        >
          Cancelar
        </button>
      </div>
    </div>
  );
}
