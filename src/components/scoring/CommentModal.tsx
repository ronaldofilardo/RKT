'use client';

import { Modal } from '@/components/ui/modal';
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

  return (
    <>
      <Modal
        open={isOpen}
        onClose={modal.dismiss.requestDismiss}
        ariaLabel={title}
        size="sm"
        showCloseButton={false}
        zIndexClassName="z-[2100]"
        closeOnBackdrop={!modal.isSubmitting}
        closeOnEscape={!modal.isSubmitting && !modal.dismiss.isConfirmOpen}
        panelClassName="p-0 overflow-hidden bg-telemetry-elevated"
      >
        <div role="presentation" onKeyDown={modal.onKeyDownAction}>
          <CommentModalBody
            title={title}
            isSubmitting={modal.isSubmitting}
            notes={modal.notes}
            textareaRef={modal.textareaRef}
            onSave={modal.saveComment}
            onClose={modal.dismiss.requestDismiss}
          />
        </div>
      </Modal>
      <DiscardConfirmDialog
        open={modal.dismiss.isConfirmOpen}
        zIndexClass="z-[2200]"
        onConfirm={modal.dismiss.confirmDismiss}
        onCancel={modal.dismiss.cancelDismiss}
      />
    </>
  );
}
