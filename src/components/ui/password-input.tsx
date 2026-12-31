'use client';

import React, { useState } from 'react';

export interface PasswordInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
}

export function PasswordInput({
  id = 'password',
  name = 'password',
  className = '',
  error = false,
  ...props
}: PasswordInputProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="relative w-full">
      <input
        id={id}
        name={name}
        type={showPassword ? 'text' : 'password'}
        className={`w-full px-3 py-2 min-h-[44px] pr-11 text-sm border rounded-lg bg-telemetry-elevated text-telemetry-text-primary placeholder:text-telemetry-text-muted/70 focus:outline-none focus:ring-2 transition-colors ${
          error
            ? 'border-telemetry-error focus:border-telemetry-error focus:ring-telemetry-error/30 bg-telemetry-error/10'
            : 'border-telemetry-border/20 focus:border-telemetry-blue focus:ring-telemetry-blue/30'
        } ${className}`}
        {...props}
      />
      <button
        type="button"
        onClick={() => setShowPassword((prev) => !prev)}
        aria-label={showPassword ? 'Ocultar senha' : 'Visualizar senha'}
        aria-pressed={showPassword}
        title={showPassword ? 'Ocultar senha' : 'Visualizar senha'}
        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-telemetry-text-muted hover:text-telemetry-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue rounded transition-colors"
      >
        {showPassword ? (
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
          </svg>
        ) : (
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        )}
      </button>
    </div>
  );
}
