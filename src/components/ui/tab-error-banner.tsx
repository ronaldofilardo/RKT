'use client';

interface TabErrorBannerProps {
  message: string;
  onRetry?: () => void;
}

export function TabErrorBanner({ message, onRetry }: TabErrorBannerProps) {
  return (
    <div
      role="alert"
      className="bg-telemetry-card rounded-xl shadow border border-telemetry-error/30 p-6 text-center space-y-3"
    >
      <p className="text-sm font-medium text-telemetry-text-primary">
        Não foi possível carregar estas informações
      </p>
      <p className="text-sm text-telemetry-text-muted max-w-md mx-auto">
        {message}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="min-h-[40px] rounded-lg bg-telemetry-blue px-4 py-2 text-sm font-semibold text-white hover:bg-telemetry-blue/90 transition-colors"
        >
          Tentar novamente
        </button>
      )}
    </div>
  );
}
