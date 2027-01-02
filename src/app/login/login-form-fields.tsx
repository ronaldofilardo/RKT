'use client';

import { useState } from 'react';
import { PasswordInput } from '@/components/ui/password-input';
import { validateIdentifier } from '@/app/signup/signup-validation.logic';

interface LoginFormFieldsProps {
  errorField?: 'identifier' | 'password' | 'both' | null;
}

export function LoginFormFields({ errorField }: LoginFormFieldsProps) {
  const [identifierError, setIdentifierError] = useState<string | null>(null);
  const isIdentifierError = errorField === 'identifier' || errorField === 'both';
  const isPasswordError = errorField === 'password' || errorField === 'both';
  const hasIdError = isIdentifierError || Boolean(identifierError);

  return (
    <>
      <div>
        <label
          className="block text-sm font-medium text-telemetry-text-primary mb-1"
          htmlFor="identifier"
        >
          E-mail ou CPF
        </label>
        <input
          id="identifier"
          name="identifier"
          type="text"
          autoComplete="username"
          placeholder="ex: usuario@email.com ou 123.456.789-00"
          required
          aria-invalid={hasIdError}
          aria-describedby={identifierError ? 'login-identifier-error' : undefined}
          onBlur={(e) => setIdentifierError(validateIdentifier(e.target.value))}
          onChange={(e) => { if (identifierError) setIdentifierError(validateIdentifier(e.target.value)); }}
          className={`w-full px-3 py-3 text-base border rounded-lg focus:outline-none focus:ring-2 transition-colors bg-telemetry-elevated/40 text-telemetry-text-primary placeholder:text-telemetry-text-muted/60 ${
            hasIdError
              ? 'border-telemetry-error focus:border-telemetry-error focus:ring-telemetry-error/20 bg-telemetry-error/10'
              : 'border-telemetry-border/20 focus:border-telemetry-blue focus:ring-telemetry-blue/20'
          }`}
        />
        {identifierError && (
          <p id="login-identifier-error" role="alert" className="text-xs text-telemetry-error mt-1">
            {identifierError}
          </p>
        )}
      </div>

      <div>
        <label
          className="block text-sm font-medium text-telemetry-text-primary mb-1"
          htmlFor="password"
        >
          Senha
        </label>
        <PasswordInput
          id="password"
          name="password"
          autoComplete="current-password"
          placeholder="Digite sua senha"
          required
          error={isPasswordError}
        />
      </div>
    </>
  );
}
