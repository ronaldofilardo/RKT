'use client';

interface LoadMoreButtonProps {
  hasMore?: boolean;
  loading?: boolean;
  label: string;
  onClick?: () => void;
}

export function LoadMoreButton({ hasMore, loading, label, onClick }: LoadMoreButtonProps) {
  if (!hasMore || !onClick) return null;

  return (
    <div className="flex justify-center pt-2">
      <button
        type="button"
        onClick={onClick}
        disabled={loading}
        className="px-4 py-2 rounded-lg text-xs font-semibold bg-telemetry-elevated hover:bg-telemetry-elevated/80 text-telemetry-text-primary border border-telemetry-border/30 transition-colors cursor-pointer disabled:opacity-50"
      >
        {loading ? 'Carregando...' : label}
      </button>
    </div>
  );
}
