import type { ComponentType, ReactNode } from 'react';
import { AlertIcon, InfoIcon, TipIcon } from './mdx-icons';

export type CalloutTone = 'info' | 'warn' | 'tip';

export interface CalloutProps {
  tone?: CalloutTone;
  title?: string;
  children?: ReactNode;
}

const TONE_STYLES: Record<CalloutTone, { Icon: ComponentType<{ className?: string }>; border: string; label: string }> = {
  info: {
    Icon: InfoIcon,
    border: 'border-telemetry-blue/40 bg-telemetry-surface/50',
    label: 'Informação',
  },
  warn: {
    Icon: AlertIcon,
    border: 'border-telemetry-border/60 bg-telemetry-surface/70',
    label: 'Atenção',
  },
  tip: {
    Icon: TipIcon,
    border: 'border-telemetry-blue/30 bg-telemetry-surface/40',
    label: 'Dica',
  },
};

/** Bloco de destaque semântico para artigos MDX da Academy. */
export function Callout({ tone = 'info', title, children }: CalloutProps) {
  const style = TONE_STYLES[tone];
  const { Icon } = style;
  return (
    <aside
      role="note"
      aria-label={title ?? style.label}
      className={`my-5 rounded-lg border p-4 text-sm text-telemetry-text-primary [&_a]:rounded [&_a]:focus-visible:outline-none [&_a]:focus-visible:ring-2 [&_a]:focus-visible:ring-telemetry-blue ${style.border}`}
    >
      <div className="mb-1.5 flex items-center gap-2 font-semibold text-telemetry-text-primary">
        <Icon className="h-4 w-4 shrink-0 text-telemetry-blue-light" />
        <span>{title ?? style.label}</span>
      </div>
      <div className="text-telemetry-text-muted [&>p:last-child]:mb-0">{children}</div>
    </aside>
  );
}
