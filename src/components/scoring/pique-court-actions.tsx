'use client';

import { formatPiqueRegisterButtonLabel } from './pique-action-label.logic';

const secBtn =
  'rounded-xl border px-3 py-2 text-xs font-bold transition-opacity active:scale-[0.97] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed';

interface PiqueCourtActionsProps {
  disabled: boolean;
  hasZone: boolean;
  actionLabel?: string;
  allowInvertSide?: boolean;
  onRegister: () => void;
  onInvertSide: () => void;
  onClear: () => void;
}

export function PiqueCourtActions({
  disabled,
  hasZone,
  actionLabel,
  allowInvertSide = true,
  onRegister,
  onInvertSide,
  onClear,
}: PiqueCourtActionsProps) {
  return (
    <div className="flex flex-col gap-2 w-full">
      <button
        type="button" disabled={disabled || !hasZone}
        onClick={onRegister}
        className="w-full py-2.5 px-4 rounded-xl bg-telemetry-volt hover:opacity-90 text-telemetry-base text-xs sm:text-sm font-bold leading-tight text-center transition-colors active:scale-[0.98] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed shadow-[0_0_12px_rgba(var(--telemetry-volt)/0.35)]"
      >
        {formatPiqueRegisterButtonLabel(actionLabel)}
      </button>
      <div className={`grid gap-2 w-full ${allowInvertSide ? 'grid-cols-2' : 'grid-cols-1'}`}>
        {allowInvertSide && (
          <button
            type="button" disabled={disabled} onClick={onInvertSide}
            className={`${secBtn} bg-white/[0.06] border-telemetry-border/15 text-telemetry-text-primary`}
          >
            Inverter lado
          </button>
        )}
        <button
          type="button" disabled={disabled || !hasZone} onClick={onClear}
          className={`${secBtn} bg-transparent border-telemetry-alert/50 text-telemetry-alert`}
        >
          Limpar
        </button>
      </div>
    </div>
  );
}
