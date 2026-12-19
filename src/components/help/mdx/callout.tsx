import type { ReactNode } from 'react';

export type CalloutTone = 'info' | 'warn' | 'tip';

export interface CalloutProps {
  tone?: CalloutTone;
  title?: string;
  children?: ReactNode;
}

const TONE_STYLES: Record<CalloutTone, { icon: string; border: string; label: string }> = {
  info: {
    icon: 'ℹ️',
    border: 'border-telemetry-blue/40 bg-telemetry-surface/50',
    label: 'Informação',
  },
  warn: {
    icon: '⚠️',
    border: 'border-telemetry-border/60 bg-telemetry-surface/70',
    label: 'Atenção',
  },
  tip: {
    icon: '💡',
    border: 'border-telemetry-blue/30 bg-telemetry-surface/40',
    label: 'Dica',
  },
};

/** Bloco de destaque semântico para artigos MDX da Academy. */
export function Callout({ tone = 'info', title, children }: CalloutProps) {
  const style = TONE_STYLES[tone];
  return (
    <aside
      role="note"
      aria-label={title ?? style.label}
      className={`my-5 rounded-lg border p-4 text-sm text-telemetry-text-primary ${style.border}`}
    >
      <div className="mb-1.5 flex items-center gap-2 font-semibold text-telemetry-text-primary">
        <span aria-hidden="true">{style.icon}</span>
        <span>{title ?? style.label}</span>
      </div>
      <div className="text-telemetry-text-muted [&>p:last-child]:mb-0">{children}</div>
    </aside>
  );
}
