'use client';

import { useState } from 'react';
import { Modal } from '@/components/ui/modal';
import { useVoiceRecorder } from '@/hooks/useVoiceRecorder';
import { NoteVoiceControls } from './point-details-notes-voice-controls';
import { NoteModeTabs, NoteTextarea, NoteFooterButtons } from './point-details-notes-fields';
import { DiscardConfirmDialog } from '@/components/DiscardConfirmDialog';
import { useDismissConfirm } from '@/hooks/use-dismiss-confirm';

interface PointDetailsNotesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (noteText: string, audio?: { blob: Blob; durationMs: number }) => void;
}

export function PointDetailsNotesModal({
  isOpen,
  onClose,
  onSave,
}: PointDetailsNotesModalProps) {
  const [noteMode, setNoteMode] = useState<'text' | 'voice'>('text');
  const [noteText, setNoteText] = useState('');
  const voiceRecorder = useVoiceRecorder();

  const savePointNotes = async () => {
    let audioBlob = voiceRecorder.audioBlob;
    let durationMs = voiceRecorder.durationMs;

    if (voiceRecorder.state === 'recording') {
      const result = await voiceRecorder.stopRecording();
      if (result) {
        audioBlob = result.blob;
        durationMs = result.durationMs;
      }
    }

    const audio = audioBlob
      ? { blob: audioBlob, durationMs }
      : undefined;
    onSave(noteText.trim(), audio);
    setNoteText('');
    voiceRecorder.clear();
    onClose();
  };

  const clearNotesInput = () => {
    setNoteText('');
    voiceRecorder.clear();
    onClose();
  };

  const hasContent = Boolean(noteText.trim() || voiceRecorder.audioBlob);
  const dismiss = useDismissConfirm({ onClose: clearNotesInput, enabled: hasContent });

  if (!isOpen) return null;

  return (
    <>
      <Modal
        open={isOpen}
        onClose={dismiss.requestDismiss}
        ariaLabel="Observações do ponto"
        size="sm"
        showCloseButton={false}
        zIndexClassName="z-[2100]"
        closeOnEscape={!dismiss.isConfirmOpen}
      >
        <h3 className="text-telemetry-text-primary font-bold text-center text-lg mb-1">Observações do Ponto</h3>
        <p className="text-telemetry-text-muted text-center text-sm mb-4">Registe detalhes importantes sobre este ponto</p>

        <NoteModeTabs noteMode={noteMode} onModeChange={setNoteMode} />

        {noteMode === 'text' ? (
          <NoteTextarea value={noteText} onChange={setNoteText} />
        ) : (
          <NoteVoiceControls recorder={voiceRecorder} />
        )}

        <NoteFooterButtons hasContent={hasContent} onSave={savePointNotes} onClear={clearNotesInput} />
      </Modal>
      <DiscardConfirmDialog open={dismiss.isConfirmOpen} zIndexClass="z-[2200]" onConfirm={dismiss.confirmDismiss} onCancel={dismiss.cancelDismiss} />
    </>
  );
}
