export function RouteSkeleton({ label = 'Carregando...' }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className="min-h-screen bg-telemetry-base text-telemetry-text-primary p-4 sm:p-6"
    >
      <div className="max-w-4xl mx-auto space-y-4 animate-pulse">
        <div className="h-12 w-full rounded-xl bg-telemetry-surface border border-telemetry-border/15" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="h-28 rounded-xl bg-telemetry-surface border border-telemetry-border/15" />
          <div className="h-28 rounded-xl bg-telemetry-surface border border-telemetry-border/15" />
        </div>
        <div className="h-48 w-full rounded-xl bg-telemetry-surface border border-telemetry-border/15" />
      </div>
    </div>
  );
}
