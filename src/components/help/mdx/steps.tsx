import type { ReactNode } from 'react';

export interface StepsProps {
  children?: ReactNode;
}

export interface StepProps {
  number?: number;
  title?: string;
  children?: ReactNode;
}

/** Container visual de passo a passo numerado para artigos MDX. */
export function Steps({ children }: StepsProps) {
  return (
    <ol className="my-5 space-y-4 border-l border-telemetry-border/30 pl-5 list-none">
      {children}
    </ol>
  );
}

/** Passo individual dentro de `<Steps>`. */
export function Step({ number, title, children }: StepProps) {
  return (
    <li className="relative pl-1">
      <div className="flex items-start gap-3">
        {number !== undefined && (
          <span
            aria-hidden="true"
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-telemetry-blue/40 bg-telemetry-surface text-xs font-semibold text-telemetry-blue-light"
          >
            {number}
          </span>
        )}
        <div className="min-w-0 flex-1">
          {title && (
            <p className="mb-1 font-semibold text-telemetry-text-primary">{title}</p>
          )}
          <div className="text-sm text-telemetry-text-muted [&>p:last-child]:mb-0">
            {children}
          </div>
        </div>
      </div>
    </li>
  );
}
