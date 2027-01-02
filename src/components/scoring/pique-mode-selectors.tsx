'use client';

import type { RallyErrorOutcome, ServeCourtSide } from '@/core/scoring/court-allowed-zone.types';

const baseBtn =
  'rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-colors active:scale-[0.98] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed min-h-[32px]';

interface PiqueErrorOutcomeToggleProps {
  value: RallyErrorOutcome;
  disabled?: boolean;
  onChange: (value: RallyErrorOutcome) => void;
}

export function PiqueErrorOutcomeToggle({ value, disabled = false, onChange }: PiqueErrorOutcomeToggleProps) {
  const btnCls = (active: boolean) =>
    `${baseBtn} ${
      active
        ? 'bg-telemetry-alert/25 border-telemetry-alert text-telemetry-text-primary shadow-[0_0_8px_rgba(var(--telemetry-alert)/0.3)]'
        : 'bg-white/[0.05] border-telemetry-border/15 text-telemetry-text-muted hover:text-telemetry-text-primary'
    }`;

  return (
    <div role="group" aria-label="Tipo de erro" className="grid grid-cols-2 gap-1.5 w-full">
      <button type="button" disabled={disabled} aria-pressed={value === 'out'} onClick={() => onChange('out')} className={btnCls(value === 'out')}>
        Fora (OUT)
      </button>
      <button type="button" disabled={disabled} aria-pressed={value === 'net'} onClick={() => onChange('net')} className={btnCls(value === 'net')}>
        Rede (NET)
      </button>
    </div>
  );
}

interface PiqueServeSideToggleProps {
  value: ServeCourtSide;
  disabled?: boolean;
  onChange: (value: ServeCourtSide) => void;
}

export function PiqueServeSideToggle({ value, disabled = false, onChange }: PiqueServeSideToggleProps) {
  const btnCls = (active: boolean) =>
    `${baseBtn} ${
      active
        ? 'bg-telemetry-volt/25 border-telemetry-volt text-telemetry-volt shadow-[0_0_8px_rgba(var(--telemetry-volt)/0.3)]'
        : 'bg-white/[0.05] border-telemetry-border/15 text-telemetry-text-muted hover:text-telemetry-text-primary'
    }`;

  return (
    <div role="group" aria-label="Lado do saque no ponto decisivo" className="grid grid-cols-2 gap-1.5 w-full">
      <button type="button" disabled={disabled} aria-pressed={value === 'deuce'} onClick={() => onChange('deuce')} className={btnCls(value === 'deuce')}>
        Iguais
      </button>
      <button type="button" disabled={disabled} aria-pressed={value === 'ad'} onClick={() => onChange('ad')} className={btnCls(value === 'ad')}>
        Vantagem
      </button>
    </div>
  );
}
