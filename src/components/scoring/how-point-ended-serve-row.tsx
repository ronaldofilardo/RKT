'use client';

interface HowPointEndedServeRowProps {
  isAceSelected: boolean;
  firstServeErrorRegistered: boolean;
  disabled: boolean;
  activeFault?: 'out' | 'net' | null;
  aceDetailsEnabled?: boolean;
  dfDetailsEnabled?: boolean;
  detailsDisabled?: boolean;
  onSelectAce: () => void;
  onSelectFault: (type: 'out' | 'net') => void;
  onAceDetailsToggle?: () => void;
  onDfDetailsToggle?: () => void;
}

const checkboxInput = 'h-3.5 w-3.5 accent-telemetry-volt bg-telemetry-card cursor-pointer rounded';

export function HowPointEndedServeRow({
  isAceSelected, firstServeErrorRegistered, disabled, activeFault,
  aceDetailsEnabled = false, dfDetailsEnabled = false, detailsDisabled = false,
  onSelectAce, onSelectFault, onAceDetailsToggle, onDfDetailsToggle,
}: HowPointEndedServeRowProps) {
  const cbDisabled = disabled || detailsDisabled;
  const cbLabelCls = cbDisabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer';
  const faultBtn = (type: 'out' | 'net') => {
    const isActive = activeFault === type;
    const activeCls = 'bg-telemetry-alert/25 border-telemetry-alert text-telemetry-text-primary shadow-[0_0_8px_rgba(var(--telemetry-alert)/0.3)]';
    const idleCls = 'bg-telemetry-elevated hover:bg-telemetry-alert/20 hover:border-telemetry-alert/50 border-telemetry-border/20 text-telemetry-text-primary';
    return (
      <button
        key={type} type="button" disabled={disabled} onClick={() => onSelectFault(type)}
        className={`rounded-lg border py-1.5 text-xs font-bold tracking-wide transition-colors active:scale-95 disabled:cursor-not-allowed flex items-center justify-center min-h-[34px] sm:min-h-[40px] ${isActive ? activeCls : idleCls}`}
      >
        {type.toUpperCase()}
      </button>
    );
  };

  return (
    <div className="grid grid-cols-2 gap-1.5 sm:gap-2 items-stretch">
      <div
        className={`flex flex-col justify-between rounded-xl border overflow-hidden transition-colors min-h-[82px] sm:min-h-[96px] ${
          isAceSelected
            ? 'border-telemetry-volt bg-telemetry-volt/20 text-telemetry-volt shadow-[0_0_10px_rgba(var(--telemetry-volt)/0.35)]'
            : 'border-telemetry-blue-light/35 bg-telemetry-blue/25 hover:bg-telemetry-blue/40 text-telemetry-text-primary'
        } ${disabled ? 'opacity-40' : ''}`}
      >
        <button
          type="button"
          disabled={disabled}
          aria-pressed={isAceSelected}
          onClick={onSelectAce}
          className="flex-1 w-full flex items-center justify-center text-base sm:text-lg font-bold tracking-wide active:scale-[0.98] disabled:cursor-not-allowed transition-transform"
        >
          ACE
        </button>
        {onAceDetailsToggle && (
          <label className={`flex items-center justify-center gap-1.5 py-1 px-2 border-t border-white/10 bg-black/20 text-[10px] sm:text-[11px] font-medium text-telemetry-text-muted select-none ${cbLabelCls}`}>
            <input type="checkbox" aria-label="Detalhes do ACE" checked={aceDetailsEnabled} onChange={onAceDetailsToggle} disabled={cbDisabled} className={checkboxInput} />
            <span>Detalhes</span>
          </label>
        )}
      </div>

      <div className={`flex flex-col justify-between rounded-xl border border-white/10 bg-white/[0.04] p-1.5 gap-1 ${disabled ? 'opacity-40' : ''}`}>
        <span className="text-[11px] font-semibold text-telemetry-text-primary leading-none text-center">
          {firstServeErrorRegistered ? '2º saque' : '1º saque'}
        </span>
        <div className="grid grid-cols-2 gap-1.5 w-full flex-1 items-center">
          {faultBtn('out')}
          {faultBtn('net')}
        </div>
        {onDfDetailsToggle && (
          <label className={`flex items-center justify-center gap-1.5 text-[10px] sm:text-[11px] font-medium text-telemetry-text-muted select-none ${cbLabelCls}`}>
            <input type="checkbox" aria-label="Detalhes da DF" checked={dfDetailsEnabled} onChange={onDfDetailsToggle} disabled={cbDisabled} className={checkboxInput} />
            <span>Detalhes da Falta</span>
          </label>
        )}
      </div>
    </div>
  );
}
