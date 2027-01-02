'use client';

import { EFFECT_OPTIONS } from './server-effect-modal-controls';

const btnBase =
  'rounded-lg border px-2 py-1.5 text-[11px] font-bold transition-colors active:scale-[0.98] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed min-h-[32px]';

interface PiqueServeEffectSelectorProps {
  value: string | null;
  disabled?: boolean;
  onChange: (value: string | null) => void;
}

/** Seletor opcional e toggleável de efeito do saque (TopSpin | Slice | Flat) no modal Quique. */
export function PiqueServeEffectSelector({ value, disabled = false, onChange }: PiqueServeEffectSelectorProps) {
  return (
    <div className="w-full" role="group" aria-label="Efeito do saque">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-telemetry-text-muted mb-1">Efeito</p>
      <div className="grid grid-cols-3 gap-1.5">
        {EFFECT_OPTIONS.map((opt) => {
          const active = value === opt.value;
          const cls = active
            ? 'bg-telemetry-volt/15 border-telemetry-volt text-telemetry-volt shadow-[0_0_8px_rgba(var(--telemetry-volt)/0.3)]'
            : 'bg-white/[0.05] border-white/15 text-telemetry-text-muted hover:text-telemetry-text-primary';
          return (
            <button
              key={opt.value}
              type="button"
              disabled={disabled}
              aria-pressed={active}
              onClick={() => onChange(active ? null : opt.value)}
              className={`${btnBase} ${cls}`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
