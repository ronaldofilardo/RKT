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
  const idle = 'bg-telemetry-elevated border-white/10 text-telemetry-text-muted hover:border-white/25 hover:text-telemetry-text-primary';
  return (
    <Tooltip content="Marcar quique na quadra" align="center">
      <button
        type="button"
        data-compact="true"
        aria-pressed={piqueEnabled}
        aria-label="Marcar quique na quadra"
        onClick={onPiqueToggle}
        disabled={disabled}
        className={`border min-h-[36px] min-w-[30px] sm:min-h-[36px] sm:min-w-[34px] p-0.5 rounded-md font-bold text-[11px] sm:text-xs flex items-center justify-center transition-colors active:scale-[0.97] disabled:opacity-40 select-none cursor-pointer ${
          piqueEnabled ? active : idle
        }`}
      >
        <span aria-hidden="true">📍</span>
      </button>
    </Tooltip>
  );
}
