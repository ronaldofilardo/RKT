'use client';

import { Tooltip } from '@/components/ui/tooltip';

interface PiqueToggleButtonProps {
  piqueEnabled?: boolean;
  onPiqueToggle?: () => void;
  disabled?: boolean;
}

/**
 * Toggle "📍" (Quique) no footer: clicou ativa, clicou de novo desativa.
 */
export function PiqueToggleButton({ piqueEnabled = false, onPiqueToggle, disabled }: PiqueToggleButtonProps) {
  if (!onPiqueToggle) return null;
  const active = 'bg-telemetry-volt/15 border-telemetry-volt text-telemetry-volt shadow-[0_0_8px_rgba(204,255,0,0.3)]';
  const idle = 'bg-telemetry-elevated border-telemetry-border/10 text-telemetry-text-muted hover:border-telemetry-border/25 hover:text-telemetry-text-primary';
  return (
    <Tooltip content="Marcar quique na quadra" align="center">
      <button
        type="button"
        data-compact="true"
        aria-pressed={piqueEnabled}
        aria-label="Marcar quique na quadra"
        onClick={onPiqueToggle}
        disabled={disabled}
        className={`border min-h-[36px] min-w-[30px] sm:min-h-[36px] sm:min-w-[34px] p-0.5 rounded-md font-bold text-xs flex items-center justify-center transition-colors active:scale-[0.97] disabled:opacity-40 select-none cursor-pointer ${
          piqueEnabled ? active : idle
        }`}
      >
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 21s-6-5.33-6-10a6 6 0 1112 0c0 4.67-6 10-6 10zm0-7a3 3 0 100-6 3 3 0 000 6z" /></svg>
      </button>
    </Tooltip>
  );
}
