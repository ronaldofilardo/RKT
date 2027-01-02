import React from 'react';

export type BadgeVariant = 'neutral' | 'info' | 'success' | 'warning' | 'danger' | 'purple' | 'volt';
export type BadgeSize = 'sm' | 'md';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral: 'bg-telemetry-elevated text-telemetry-text-muted border border-telemetry-border/20',
  info: 'bg-telemetry-blue/15 text-telemetry-blue-light border border-telemetry-blue/30',
  success: 'bg-telemetry-volt/15 text-telemetry-volt border border-telemetry-volt/40',
  warning: 'bg-telemetry-alert/15 text-telemetry-alert-light border border-telemetry-alert/35',
  danger: 'bg-telemetry-error/15 text-telemetry-error border border-telemetry-error/35',
  purple: 'bg-telemetry-purple/15 text-telemetry-purple border border-telemetry-purple/35',
  volt: 'bg-telemetry-volt/15 text-telemetry-volt border border-telemetry-volt/40',
};

const SIZE_CLASSES: Record<BadgeSize, string> = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2.5 py-1 text-xs',
};

export function Badge({
  variant = 'neutral',
  size = 'md',
  className = '',
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-semibold whitespace-nowrap ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}
