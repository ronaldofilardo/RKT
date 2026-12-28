'use client';

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';

export interface TooltipProps {
  content: string;
  align?: 'start' | 'center' | 'end';
  children: ReactNode;
  className?: string;
}

const ALIGN_CLASS: Record<NonNullable<TooltipProps['align']>, string> = {
  start: 'left-0',
  center: 'left-1/2 -translate-x-1/2',
  end: 'right-0',
};

export function Tooltip({ content, align = 'center', children, className = '' }: TooltipProps) {
  const tooltipId = useId();
  const [open, setOpen] = useState(false);
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoHideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = () => {
    if (longPressTimer.current) { clearTimeout(longPressTimer.current); longPressTimer.current = null; }
    if (autoHideTimer.current) { clearTimeout(autoHideTimer.current); autoHideTimer.current = null; }
  };

  useEffect(() => clearTimers, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const handleTouchStart = () => {
    clearTimers();
    longPressTimer.current = setTimeout(() => {
      setOpen(true);
      autoHideTimer.current = setTimeout(() => setOpen(false), 2200);
    }, 450);
  };

  const handleTouchEnd = () => {
    if (longPressTimer.current) { clearTimeout(longPressTimer.current); longPressTimer.current = null; }
  };

  return (
    <span
      className={`relative inline-flex ${className}`}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
      onTouchMove={handleTouchEnd}
      aria-describedby={open && content ? tooltipId : undefined}
    >
      {children}
      {open && content && (
        <span
          id={tooltipId}
          role="tooltip"
          className={`pointer-events-none absolute bottom-full mb-1.5 z-[60] whitespace-nowrap rounded-md border border-telemetry-border/20 bg-telemetry-card px-2 py-1 text-[11px] font-medium text-telemetry-text-primary shadow-xl ${ALIGN_CLASS[align]}`}
        >
          {content}
        </span>
      )}
    </span>
  );
}
