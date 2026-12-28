'use client';

import React from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'volt';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-telemetry-blue text-white hover:opacity-90 focus-visible:ring-telemetry-blue',
  secondary: 'bg-telemetry-elevated border border-telemetry-border/20 text-telemetry-text-primary hover:bg-telemetry-active focus-visible:ring-telemetry-blue',
  danger: 'bg-telemetry-error text-telemetry-base hover:opacity-90 focus-visible:ring-telemetry-error',
  ghost: 'bg-transparent text-telemetry-text-muted hover:text-telemetry-text-primary hover:bg-telemetry-elevated focus-visible:ring-telemetry-blue',
  volt: 'bg-telemetry-volt text-telemetry-base hover:opacity-90 focus-visible:ring-telemetry-volt',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-xs min-h-[34px]',
  md: 'px-4 py-2.5 text-sm min-h-[44px]',
  lg: 'px-6 py-3 text-base min-h-[48px]',
};

export function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  fullWidth = false,
  disabled,
  type = 'button',
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-telemetry-base disabled:opacity-50 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
