'use client';

import React, { useId } from 'react';
import { createPortal } from 'react-dom';
import { useModalBehavior } from './use-modal-behavior';

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl';

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  size?: ModalSize;
  role?: 'dialog' | 'alertdialog';
  descriptionId?: string;
  showCloseButton?: boolean;
  closeOnBackdrop?: boolean;
  closeOnEscape?: boolean;
  zIndexClassName?: string;
  children: React.ReactNode;
}

const SIZE_CLASSES: Record<ModalSize, string> = { sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-lg', xl: 'max-w-2xl' };

export function Modal({
  open, onClose, title, subtitle, size = 'md', role = 'dialog', descriptionId,
  showCloseButton = true, closeOnBackdrop = true, closeOnEscape = true,
  zIndexClassName = 'z-50', children,
}: ModalProps) {
  const titleId = useId();
  const internalSubtitleId = useId();
  const { panelRef } = useModalBehavior({ open, closeOnEscape, onClose });

  if (!open || typeof document === 'undefined') return null;

  const describedBy = descriptionId ?? (subtitle ? internalSubtitleId : undefined);

  return createPortal(
    <div className={`fixed inset-0 ${zIndexClassName} flex items-center justify-center p-4`}>
      {closeOnBackdrop ? (
        <button
          type="button"
          tabIndex={-1}
          aria-label="Fechar janela"
          onClick={onClose}
          className="absolute inset-0 bg-black/70 backdrop-blur-sm cursor-default"
        />
      ) : (
        <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" aria-hidden="true" />
      )}
      <div
        ref={panelRef}
        tabIndex={-1}
        role={role}
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-describedby={describedBy}
        className={`relative w-full ${SIZE_CLASSES[size]} max-h-[90dvh] overflow-y-auto rounded-2xl border border-telemetry-border/15 bg-telemetry-card p-6 text-telemetry-text-primary shadow-2xl outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue/40`}
      >
        {(title || showCloseButton) && (
          <div className="flex items-start justify-between gap-3 mb-4">
            <div className="min-w-0">
              {title && (
                <h2 id={titleId} className="text-base sm:text-lg font-bold text-telemetry-text-primary">
                  {title}
                </h2>
              )}
              {subtitle && (
                <p id={internalSubtitleId} className="text-xs sm:text-sm text-telemetry-text-muted mt-1">
                  {subtitle}
                </p>
              )}
            </div>
            {showCloseButton && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar"
                className="shrink-0 w-9 h-9 inline-flex items-center justify-center rounded-lg border border-telemetry-border/15 text-telemetry-text-muted hover:text-telemetry-text-primary hover:bg-telemetry-elevated transition-colors cursor-pointer"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              </button>
            )}
          </div>
        )}
        {children}
      </div>
    </div>,
    document.body,
  );
}
