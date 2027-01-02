'use client';

import type { ToastMessage, ToastType } from './toast-types';
import { ToastIcon } from './toast-icon';

const ACCENT: Record<ToastType, string> = {
  success: 'border-l-telemetry-volt',
  error: 'border-l-telemetry-error',
  warning: 'border-l-telemetry-alert',
  info: 'border-l-telemetry-blue',
  loading: 'border-l-telemetry-text-muted',
};

const ICON_COLOR: Record<ToastType, string> = {
  success: 'text-telemetry-volt',
  error: 'text-telemetry-error',
  warning: 'text-telemetry-alert',
  info: 'text-telemetry-blue',
  loading: 'text-telemetry-text-muted',
};

export function ToastItem({ toast, onDismiss }: { toast: ToastMessage; onDismiss: () => void }) {
  const isUrgent = toast.type === 'error' || toast.type === 'warning';

  return (
    <div
      data-testid="toast"
      data-toast-type={toast.type}
      role={isUrgent ? 'alert' : 'status'}
      aria-live={isUrgent ? 'assertive' : 'polite'}
      className={`pointer-events-auto w-full sm:max-w-sm pl-3 pr-2 py-3 rounded-lg border border-telemetry-border/20 border-l-4 bg-telemetry-card shadow-elev-raised flex items-start gap-2.5 text-telemetry-text-primary animate-slide-in-right ${ACCENT[toast.type]}`}
    >
      <span
        className={`mt-0.5 shrink-0 ${ICON_COLOR[toast.type]}`}
        aria-hidden="true"
      >
        <ToastIcon type={toast.type} />
      </span>

      <div className="flex-1 min-w-0 space-y-1.5">
        <p className="text-sm font-medium break-words">{toast.message}</p>
        {toast.action && (
          <button
            type="button"
            onClick={() => {
              toast.action?.onClick();
              onDismiss();
            }}
            className="text-xs font-semibold text-telemetry-volt hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-volt"
          >
            {toast.action.label}
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={onDismiss}
        aria-label="Fechar notificação"
        className="shrink-0 rounded p-1 text-telemetry-text-muted hover:text-telemetry-text-primary leading-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-volt"
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M18 6 6 18M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}
