'use client';

import type { HowPointEnded } from './usePointAnnotationFlow';
import { HowPointEndedServeRow } from './how-point-ended-serve-row';
import { HowPointEndedHeader } from './how-point-ended-header';

interface HowPointEndedBarProps {
  onSelect: (option: HowPointEnded) => void;
  onSelectFault: (type: 'out' | 'net') => void;
  selected: HowPointEnded | null;
  firstServeErrorRegistered: boolean;
  disabled?: boolean;
  isProcessing?: boolean;
  activeFault?: 'out' | 'net' | null;
  aceDetailsEnabled?: boolean;
  dfDetailsEnabled?: boolean;
  detailsDisabled?: boolean;
  onAceDetailsToggle?: () => void;
  onDfDetailsToggle?: () => void;
}

const RALLY_OPTIONS: Array<{ value: HowPointEnded; label: string; toneClass: string }> = [
  {
    value: 'WINNER',
    label: 'WINNER',
    toneClass: 'border-telemetry-volt/35 bg-telemetry-volt/10 hover:bg-telemetry-volt/20 text-telemetry-text-primary',
  },
  {
    value: 'ERRO_FORCADO',
    label: 'ERRO FORÇADO',
    toneClass: 'border-telemetry-orange/40 bg-telemetry-orange/15 hover:bg-telemetry-orange/25 text-telemetry-text-primary',
  },
  {
    value: 'ERRO_NAO_FORCADO',
    label: 'ERRO NÃO FORÇADO',
    toneClass: 'border-telemetry-alert/40 bg-telemetry-alert/15 hover:bg-telemetry-alert/25 text-telemetry-text-primary',
  },
];

export function HowPointEndedBar({
  onSelect,
  onSelectFault,
  selected,
  firstServeErrorRegistered,
  disabled = false,
  isProcessing = false,
  activeFault,
  aceDetailsEnabled,
  dfDetailsEnabled,
  detailsDisabled,
  onAceDetailsToggle,
  onDfDetailsToggle,
}: HowPointEndedBarProps) {
  return (
    <section
      aria-label="Como terminou o ponto"
      aria-busy={isProcessing || undefined}
      className="rounded-xl bg-telemetry-card/90 backdrop-blur-sm border border-white/10 px-2 sm:px-3 py-2 flex flex-col gap-1.5 sm:gap-2"
    >
      <HowPointEndedHeader isProcessing={isProcessing} />

      <HowPointEndedServeRow
        isAceSelected={selected === 'ACE'}
        firstServeErrorRegistered={firstServeErrorRegistered}
        disabled={disabled}
        activeFault={activeFault}
        aceDetailsEnabled={aceDetailsEnabled}
        dfDetailsEnabled={dfDetailsEnabled}
        detailsDisabled={detailsDisabled}
        onSelectAce={() => onSelect('ACE')}
        onSelectFault={onSelectFault}
        onAceDetailsToggle={onAceDetailsToggle}
        onDfDetailsToggle={onDfDetailsToggle}
      />

      <div className="grid grid-cols-3 gap-1.5 sm:gap-2 items-stretch">
        {RALLY_OPTIONS.map((opt) => {
          const isSelected = selected === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              disabled={disabled}
              aria-pressed={isSelected}
              onClick={() => onSelect(opt.value)}
              className={`rounded-xl border px-1.5 py-2 text-[11px] sm:text-xs font-bold leading-tight transition-opacity disabled:opacity-40 flex items-center justify-center text-center min-h-[52px] sm:min-h-[62px] active:scale-[0.98] ${opt.toneClass} ${
                isSelected ? 'ring-2 ring-telemetry-volt shadow-[0_0_10px_rgba(var(--telemetry-volt)/0.35)]' : ''
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </section>
  );
}
