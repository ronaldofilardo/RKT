import type { ReactNode } from 'react';
import { ChevronDownIcon } from './mdx-icons';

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
      <summary className="cursor-pointer list-none px-4 py-3 text-sm font-semibold text-telemetry-text-primary flex items-center justify-between gap-2 hover:bg-telemetry-surface/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue transition-colors select-none">
        <span>{title}</span>
        <span
          aria-hidden="true"
          className="text-telemetry-text-muted transition-transform motion-reduce:transition-none group-open:rotate-180"
        >
          <ChevronDownIcon />
        </span>
      </summary>
      <div className="px-4 pb-4 pt-2 border-t border-telemetry-border/15 text-sm leading-relaxed">
        {children}
      </div>
    </details>
  );
}
