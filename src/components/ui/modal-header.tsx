'use client';

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | 'xl-form' | '2xl';

export const MODAL_SIZE_CLASSES: Record<ModalSize, string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  'xl-form': 'max-w-xl',
  xl: 'max-w-2xl',
  '2xl': 'max-w-3xl',
};

interface ModalHeaderProps {
  title?: string;
  subtitle?: string;
  titleId: string;
  subtitleId: string;
  showCloseButton: boolean;
  onClose: () => void;
}

export function ModalHeader({
  title,
  subtitle,
  titleId,
  subtitleId,
  showCloseButton,
  onClose,
}: ModalHeaderProps) {
  if (!title && !showCloseButton) return null;

  return (
    <div className="flex items-start justify-between gap-3 mb-4">
      <div className="min-w-0">
        {title && (
          <h2 id={titleId} className="text-base sm:text-lg font-bold text-telemetry-text-primary">
            {title}
          </h2>
        )}
        {subtitle && (
          <p id={subtitleId} className="text-xs sm:text-sm text-telemetry-text-muted mt-1">
            {subtitle}
          </p>
        )}
      </div>
      {showCloseButton && (
        <button
          type="button"
          data-compact="true"
          onClick={onClose}
          aria-label="Fechar"
          className="shrink-0 w-9 h-9 inline-flex items-center justify-center rounded-lg border border-telemetry-border/15 text-telemetry-text-muted hover:text-telemetry-text-primary hover:bg-telemetry-elevated transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </button>
      )}
    </div>
  );
}
