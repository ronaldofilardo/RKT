'use client';

interface PiqueToggleButtonProps {
  piqueEnabled?: boolean;
  onPiqueToggle?: () => void;
  disabled?: boolean;
}

/**
 * Toggle "📍 Pique" no footer (D3): clicou ativa, clicou de novo desativa.
 * TODO(premium): condicionar renderização ao entitlement (Seção 10 do plano).
 */
export function PiqueToggleButton({ piqueEnabled = false, onPiqueToggle, disabled }: PiqueToggleButtonProps) {
  if (!onPiqueToggle) return null;
  const active = 'bg-telemetry-volt/15 border-telemetry-volt text-telemetry-volt shadow-[0_0_8px_rgba(204,255,0,0.3)]';
  const idle = 'bg-telemetry-elevated border-white/10 text-telemetry-text-muted hover:border-white/25 hover:text-telemetry-text-primary';
  return (
    <button
      type="button"
      aria-pressed={piqueEnabled}
      aria-label="Marcar quique na quadra"
      title="Marcar quique na quadra"
      onClick={onPiqueToggle}
      disabled={disabled}
      className={`border px-2 rounded-lg font-bold text-[11px] sm:text-xs min-h-[25px] sm:min-h-[27px] flex items-center gap-1 transition-all active:scale-[0.97] disabled:opacity-40 select-none ${
        piqueEnabled ? active : idle
      }`}
    >
      📍 Quique
    </button>
  );
}
