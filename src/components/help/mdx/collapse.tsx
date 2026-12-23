import type { ReactNode } from 'react';

export interface CollapseProps {
  title?: string;
  defaultOpen?: boolean;
  children?: ReactNode;
}

export function Collapse({ title = 'Ver detalhes', defaultOpen = false, children }: CollapseProps) {
  return (
    <details
      open={defaultOpen}
      className="group my-4 rounded-xl border border-telemetry-border/25 bg-telemetry-surface/25 overflow-hidden"
    >
      <summary className="cursor-pointer list-none px-4 py-3 text-sm font-semibold text-telemetry-text-primary flex items-center justify-between gap-2 hover:bg-telemetry-surface/40 transition-colors select-none">
        <span>{title}</span>
        <span
          aria-hidden="true"
          className="text-telemetry-text-muted text-xs transition-transform group-open:rotate-180"
        >
          ▼
        </span>
      </summary>
      <div className="px-4 pb-4 pt-2 border-t border-telemetry-border/15 text-sm leading-relaxed">
        {children}
      </div>
    </details>
  );
}
