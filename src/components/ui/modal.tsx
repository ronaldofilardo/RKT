'use client';

import React, { useId } from 'react';
import { createPortal } from 'react-dom';
import { useModalBehavior } from './use-modal-behavior';
import { MODAL_SIZE_CLASSES, ModalHeader, type ModalSize } from './modal-header';

export type { ModalSize } from './modal-header';

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  size?: ModalSize;
  role?: 'dialog' | 'alertdialog';
  ariaLabel?: string;
  ariaLabelledBy?: string;
  descriptionId?: string;
  panelClassName?: string;
  showCloseButton?: boolean;
  closeOnBackdrop?: boolean;
  closeOnEscape?: boolean;
  zIndexClassName?: string;
  children: React.ReactNode;
}

export function Modal({
  open, onClose, title, subtitle, size = 'md', role = 'dialog',
  ariaLabel, ariaLabelledBy, descriptionId, panelClassName = 'p-4 sm:p-6 overflow-y-auto',
  showCloseButton = true, closeOnBackdrop = true, closeOnEscape = true,
  zIndexClassName = 'z-[var(--z-modal)]', children,
}: ModalProps) {
  const titleId = useId();
  const internalSubtitleId = useId();
  const { panelRef } = useModalBehavior({ open, closeOnEscape, onClose });

  if (!open || typeof document === 'undefined') return null;

  const labelledBy = ariaLabelledBy ?? (title ? titleId : undefined);
  const describedBy = descriptionId ?? (subtitle ? internalSubtitleId : undefined);

  return createPortal(
    <div className={`fixed inset-0 ${zIndexClassName} flex items-center justify-center p-2 sm:p-4 pb-[max(0.5rem,env(safe-area-inset-bottom))]`}>
      {closeOnBackdrop ? (
        <button
          type="button"
          tabIndex={-1}
          aria-label="Fechar janela"
          onClick={onClose}
          className="absolute inset-0 bg-black/75 backdrop-blur-sm cursor-default"
        />
      ) : (
        <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" aria-hidden="true" />
      )}
      <div
        ref={panelRef}
        tabIndex={-1}
        role={role}
        aria-modal="true"
        aria-label={labelledBy ? undefined : ariaLabel}
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        className={`relative w-full ${MODAL_SIZE_CLASSES[size]} max-h-[90dvh] rounded-2xl border border-telemetry-border/15 bg-telemetry-card text-telemetry-text-primary shadow-2xl outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue/40 ${panelClassName}`}
      >
        <ModalHeader
          title={title}
          subtitle={subtitle}
          titleId={titleId}
          subtitleId={internalSubtitleId}
          showCloseButton={showCloseButton}
          onClose={onClose}
        />
        {children}
      </div>
    </div>,
    document.body,
  );
}
