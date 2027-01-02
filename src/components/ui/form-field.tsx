'use client';

import React, { useState, useCallback } from 'react';

export interface FormFieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string | null;
  onErrorChange?: (error: string | null) => void;
  mask?: (val: string) => string;
  validate?: (val: string) => string | null;
  labelClassName?: string;
}

export function FormField({
  id,
  label,
  value,
  onChange,
  error: externalError,
  onErrorChange,
  mask,
  validate,
  labelClassName = 'text-sm font-medium text-telemetry-text-primary',
  className = '',
  onBlur: externalBlur,
  ...inputProps
}: FormFieldProps) {
  const [internalError, setInternalError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);

  const currentError = externalError ?? internalError;

  const runValidation = useCallback((val: string) => {
    if (!validate) return null;
    const err = validate(val);
    setInternalError(err);
    onErrorChange?.(err);
    return err;
  }, [validate, onErrorChange]);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const formatted = mask ? mask(raw) : raw;
    onChange(formatted);
    if (touched || currentError) {
      runValidation(formatted);
    }
  }, [mask, onChange, touched, currentError, runValidation]);

  const handleBlur = useCallback((e: React.FocusEvent<HTMLInputElement>) => {
    setTouched(true);
    runValidation(e.target.value);
    externalBlur?.(e);
  }, [runValidation, externalBlur]);

  const hasError = Boolean(currentError);

  return (
    <div className="w-full">
      <label htmlFor={id} className={`block mb-1 ${labelClassName}`}>
        {label}
      </label>
      <input
        id={id}
        value={value}
        onChange={handleChange}
        onBlur={handleBlur}
        aria-invalid={hasError}
        aria-describedby={hasError ? `${id}-error` : undefined}
        className={`w-full border rounded-lg px-3 py-2 min-h-[44px] text-base sm:text-sm bg-telemetry-elevated text-telemetry-text-primary placeholder:text-telemetry-text-muted/70 transition-colors focus-visible:outline-none focus-visible:ring-2 disabled:opacity-50 disabled:cursor-not-allowed ${hasError
          ? 'border-telemetry-error focus-visible:border-telemetry-error focus-visible:ring-telemetry-error/30 bg-telemetry-error/10'
          : 'border-telemetry-border/20 focus-visible:border-telemetry-blue focus-visible:ring-telemetry-blue/30'
          } ${className}`}
        {...inputProps}
      />
      <span
        id={hasError ? `${id}-error` : undefined}
        role={hasError ? 'alert' : undefined}
        className="min-h-[1lh] text-xs text-telemetry-error mt-1 block font-medium"
      >
        {currentError ?? ''}
      </span>
    </div>
  );
}

