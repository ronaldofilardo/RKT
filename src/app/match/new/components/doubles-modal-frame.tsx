'use client';

import { useEffect, type ReactNode } from 'react';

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
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !preventClose) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [preventClose, onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        role="button"
        tabIndex={-1}
        aria-label="Fechar modal"
        onClick={preventClose ? undefined : onClose}
        onKeyDown={(e) => {
          if (!preventClose && (e.key === 'Escape' || e.key === 'Enter')) onClose();
        }}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="doubles-server-modal-title"
        className="relative bg-telemetry-elevated rounded-2xl shadow-2xl max-w-lg w-full p-6 text-left border border-white/10 max-h-[90vh] overflow-y-auto"
      >
        <h2 id="doubles-server-modal-title" className="text-xl font-bold text-telemetry-text-primary mb-1 text-center">
          {title}
        </h2>
        <p className="text-xs text-telemetry-text-muted mb-6 text-center">
          {subtitle}
        </p>
        {children}
      </div>
    </div>
  );
}
