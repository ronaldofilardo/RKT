interface ChipProps {
  label: string;
  active: boolean;
  onClick: () => void;
}

const ACTIVE_CLASS = 'bg-telemetry-elevated/60 text-telemetry-text-primary border-telemetry-border/20';
const INACTIVE_CLASS = 'bg-telemetry-elevated text-telemetry-text-muted border-telemetry-border/10';

export function Chip({ label, active, onClick }: ChipProps) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1 text-xs font-semibold rounded-full border transition-colors ${
        active ? ACTIVE_CLASS : INACTIVE_CLASS
      }`}
      aria-pressed={active}
    >
      {label}
    </button>
  );
}