'use client';

import { useEffect, useRef } from 'react';
import { trapFocusWithin } from '@/components/confirm-alert-dialog.logic';
import { isTopModal, popOpenModal, pushOpenModal } from './modal-scroll-lock.logic';

interface UseModalBehaviorOptions {
  open: boolean;
  closeOnEscape: boolean;
  onClose: () => void;
}

export function useModalBehavior({ open, closeOnEscape, onClose }: UseModalBehaviorOptions) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  const closeOnEscapeRef = useRef(closeOnEscape);
  const modalIdRef = useRef<symbol>(Symbol('modal'));

  onCloseRef.current = onClose;
  closeOnEscapeRef.current = closeOnEscape;

  useEffect(() => {
    if (!open) return;
    const modalId = modalIdRef.current;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    pushOpenModal(modalId);
    const timer = window.setTimeout(() => panelRef.current?.focus(), 0);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isTopModal(modalId)) return;
      if (e.key === 'Escape' && closeOnEscapeRef.current) {
        e.stopPropagation();
        e.stopImmediatePropagation();
        onCloseRef.current();
        return;
      }
      trapFocusWithin(e, panelRef);
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('keydown', handleKeyDown);
      popOpenModal(modalId);
      previousFocusRef.current?.focus?.();
    };
  }, [open]);

  return { panelRef };
}
