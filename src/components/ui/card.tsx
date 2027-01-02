import React from 'react';

export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: CardPadding;
  interactive?: boolean;
}

const PADDING_CLASSES: Record<CardPadding, string> = {
  none: '',
  sm: 'p-3',
  md: 'p-4 sm:p-5',
  lg: 'p-6',
};

export function Card({
  padding = 'md',
  interactive = false,
  className = '',
  children,
  ...props
}: CardProps) {
  const interactiveCls = interactive
    ? 'transition-colors hover:bg-telemetry-elevated hover:border-telemetry-border/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue'
    : '';

  return (
    <div
      className={`rounded-xl border border-telemetry-border/15 bg-telemetry-card shadow-sm ${PADDING_CLASSES[padding]} ${interactiveCls} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
