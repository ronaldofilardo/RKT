'use client';

import type { ReactNode } from 'react';
import { Modal } from '@/components/ui/modal';
import { DiscardConfirmDialog } from '@/components/DiscardConfirmDialog';
import { useDismissConfirm } from '@/hooks/use-dismiss-confirm';

interface DoublesModalFrameProps {
  onClose: () => void;
  title: string;
  subtitle: string;
  preventClose?: boolean;
  children: ReactNode;
}

export function DoublesModalFrame({
  onClose,
  title,
  subtitle,
  preventClose = false,
  children,
}: DoublesModalFrameProps) {
  const dismiss = useDismissConfirm({ onClose, isBusy: preventClose });

  return (
    <>
      <Modal
        open
        onClose={dismiss.requestDismiss}
        size="lg"
        showCloseButton={false}
        ariaLabelledBy="doubles-server-modal-title"
        closeOnBackdrop={!preventClose}
        closeOnEscape={!preventClose && !dismiss.isConfirmOpen}
      >
        <h2 id="doubles-server-modal-title" className="text-xl font-bold text-telemetry-text-primary mb-1 text-center">
          {title}
        </h2>
        <p className="text-xs text-telemetry-text-muted mb-6 text-center">
          {subtitle}
        </p>
        {children}
      </Modal>
      <DiscardConfirmDialog open={dismiss.isConfirmOpen} onConfirm={dismiss.confirmDismiss} onCancel={dismiss.cancelDismiss} />
    </>
  );
}
