'use client';

import { createPortal } from 'react-dom';
import { useCommentModal } from './use-comment-modal';
import { CommentModalBody } from './comment-modal-body';
import { DiscardConfirmDialog } from '@/components/DiscardConfirmDialog';

interface CommentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (text: string, audio?: { blob: Blob; durationMs: number }) => Promise<void> | void;
  initialText?: string;
  title?: string;
}

export function CommentModal({
  isOpen,
  onClose,
  onSave,
  initialText = '',
  title = 'Novo Comentário',
}: CommentModalProps) {
  const modal = useCommentModal({ isOpen, onClose, onSave, initialText });

  if (!modal) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[2100] flex items-center justify-center bg-black/60"
      role="button"
      tabIndex={-1}
      aria-label="Fechar comentário"
      onClick={(e) => { if (!modal.isSubmitting && e.target === e.currentTarget) modal.dismiss.requestDismiss(); }}
      onKeyDown={modal.onKeyDownAction}
    >
      <CommentModalBody
        title={title}
        isSubmitting={modal.isSubmitting}
        notes={modal.notes}
        textareaRef={modal.textareaRef}
        onSave={modal.saveComment}
        onClose={modal.dismiss.requestDismiss}
      />
      <DiscardConfirmDialog
        open={modal.dismiss.isConfirmOpen}
        zIndexClass="z-[2200]"
        onConfirm={modal.dismiss.confirmDismiss}
        onCancel={modal.dismiss.cancelDismiss}
      />
    </div>,
    document.body,
  );
}
