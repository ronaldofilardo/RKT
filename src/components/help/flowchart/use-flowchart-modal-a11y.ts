'use client';

import { useEffect, type RefObject } from 'react';

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])';

interface UseFlowchartModalA11yParams {
  isOpen: boolean;
  containerRef: RefObject<HTMLDivElement | null>;
  skipRestoreFocusRef: RefObject<boolean>;
  onEscape: () => void;
}

/** Gerencia Escape, bloqueio de scroll, focus trap e restauração de foco do modal. */
export function useFlowchartModalA11y({
  isOpen,
  containerRef,
  skipRestoreFocusRef,
  onEscape,
}: UseFlowchartModalA11yParams) {
  useEffect(() => {
    if (!isOpen) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    containerRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onEscape();
        return;
      }
      if (event.key !== 'Tab' || !containerRef.current) return;
      const items = Array.from(containerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    const shouldSkipRestore = () => Boolean(skipRestoreFocusRef.current);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (!shouldSkipRestore()) previousFocus?.focus();
    };
  }, [isOpen, containerRef, skipRestoreFocusRef, onEscape]);
}
