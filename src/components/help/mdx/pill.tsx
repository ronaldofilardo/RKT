import type { ReactNode } from 'react';

export type PillTone = 'neutral' | 'soon' | 'info';

export interface PillProps {
  tone?: PillTone;
  children?: ReactNode;
}

const PILL_STYLES: Record<PillTone, string> = {
  neutral: 'border-telemetry-border/30 bg-telemetry-surface text-telemetry-text-muted',
  soon: 'border-telemetry-border/40 bg-telemetry-elevated text-telemetry-text-muted',
  info: 'border-telemetry-blue/40 bg-telemetry-surface text-telemetry-blue-light',
};

/** Selo compacto (ex.: "Em breve", "Só clube", "Só avulso"). */
export function Pill({ tone = 'neutral', children }: PillProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap ${PILL_STYLES[tone]}`}
    >
      {children}
    </span>
  );
}
