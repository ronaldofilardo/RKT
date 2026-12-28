'use client';

import { useEffect, useRef } from 'react';
import { isTopModal, popOpenModal, pushOpenModal } from '@/components/ui/modal-scroll-lock.logic';

export function useDashboardSidebarA11y(menuOpen: boolean, setMenuOpen: (open: boolean) => void) {
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const setMenuOpenRef = useRef(setMenuOpen);
  const modalIdRef = useRef<symbol>(Symbol('dashboard-sidebar'));

  setMenuOpenRef.current = setMenuOpen;

  useEffect(() => {
    if (!menuOpen) return;
    const modalId = modalIdRef.current;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    pushOpenModal(modalId);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isTopModal(modalId)) {
        e.stopPropagation();
        e.stopImmediatePropagation();
        setMenuOpenRef.current(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      popOpenModal(modalId);
      previousFocusRef.current?.focus?.();
    };
  }, [menuOpen]);
}
