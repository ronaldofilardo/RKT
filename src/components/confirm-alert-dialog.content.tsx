'use client';

interface ConfirmAlertDialogContentProps {
  dialogRef: React.RefObject<HTMLDivElement>;
  titleId: string;
  descriptionId: string;
  title: string;
  description?: React.ReactNode;
  error?: string | null;
  cancelRef: React.RefObject<HTMLButtonElement>;
  cancelLabel: string;
  confirmLabel: string;
  confirmClasses: string;
  loading: boolean;
  loadingLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmAlertDialogContent({
  dialogRef,
  titleId,
  descriptionId,
  title,
  description,
  error,
  cancelRef,
  cancelLabel,
  confirmLabel,
  confirmClasses,
  loading,
  loadingLabel,
  onConfirm,
  onCancel,
}: ConfirmAlertDialogContentProps) {
  return (
    <div
      ref={dialogRef}
      role="alertdialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      tabIndex={-1}
      className="relative w-full max-w-sm rounded-2xl border border-telemetry-border/15 bg-telemetry-card p-6 text-center shadow-2xl outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue"
    >
      <h2 id={titleId} className="mb-2 text-xl font-bold text-telemetry-text-primary">
        {title}
      </h2>
      {description && (
        <p id={descriptionId} className="mb-4 text-sm text-telemetry-text-muted">
          {description}
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="mb-4 rounded-lg border border-telemetry-error/30 bg-telemetry-error/10 p-2.5 text-xs text-telemetry-error"
        >
          {error}
        </p>
      )}
      <div className="mt-2 flex gap-3">
        <button
          ref={cancelRef}
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="flex-1 rounded-lg border border-telemetry-border/15 bg-telemetry-elevated px-4 py-3 font-semibold text-telemetry-text-primary transition-colors hover:bg-telemetry-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={loading}
          aria-busy={loading}
          className={`flex-1 rounded-lg px-4 py-3 font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue disabled:opacity-50 disabled:cursor-not-allowed ${confirmClasses}`}
        >
          {loading ? (loadingLabel ?? confirmLabel) : confirmLabel}
        </button>
      </div>
    </div>
  );
}
