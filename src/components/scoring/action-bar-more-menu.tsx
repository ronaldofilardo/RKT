'use client';

import { useEffect, useRef, useState } from 'react';
import { ActionBarMoreItems, type ActionBarMoreItemsProps } from './action-bar-more-items';

export type ActionBarMoreMenuProps = Omit<ActionBarMoreItemsProps, 'onSelect'>;

const TRIGGER_BTN = 'min-h-[34px] px-2 flex items-center gap-1 bg-telemetry-elevated border border-telemetry-border/15 rounded-md hover:bg-telemetry-active active:scale-[0.97] transition-colors text-[11px] sm:text-xs font-semibold text-telemetry-text-primary cursor-pointer';

export function ActionBarMoreMenu(props: ActionBarMoreMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [open]);

  const closeAnd = (fn?: () => void) => () => { setOpen(false); fn?.(); };

  return (
    <div ref={containerRef} className="relative flex items-center">
      <button
        ref={triggerRef}
        type="button"
        data-testid="more-actions-button"
        aria-label="Mais ações"
        aria-expanded={open}
        aria-controls="scoring-more-menu"
        onClick={() => setOpen((prev) => !prev)}
        className={TRIGGER_BTN}
      >
        <svg className="w-3.5 h-3.5 shrink-0" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="5" cy="12" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="19" cy="12" r="2" />
        </svg>
        <span>Mais</span>
      </button>
      {open && <ActionBarMoreItems {...props} onSelect={closeAnd} />}
    </div>
  );
}
