'use client';

import { useState } from 'react';
import { PasswordInput } from '@/components/ui/password-input';
import { PasswordStrengthMeter } from '@/components/ui/password-strength-meter';

interface AvisoPasswordFieldsProps {
  password: string;
  setPassword: (value: string) => void;
  confirmPassword: string;
  setConfirmPassword: (value: string) => void;
  disabled?: boolean;
}

export function AvisoPasswordFields({
  password,
  setPassword,
  confirmPassword,
  setConfirmPassword,
  disabled = false,
}: AvisoPasswordFieldsProps) {
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [confirmTouched, setConfirmTouched] = useState(false);

  const passwordError =
    passwordTouched && password.length < 6 ? 'A senha deve ter no mínimo 6 caracteres.' : null;
  const confirmError =
    (confirmTouched || confirmPassword.length > 0) && confirmPassword !== password
      ? 'As senhas digitadas não coincidem.'
      : null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
      <div>
        <label htmlFor="password" className="text-[11px] font-medium text-telemetry-text-muted block mb-1">
          Crie sua Senha (mín. 6 dígitos)
        </label>
        <PasswordInput
          id="password"
          required
          minLength={6}
          disabled={disabled}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onBlur={() => setPasswordTouched(true)}
          placeholder="••••••••"
          error={Boolean(passwordError)}
          aria-invalid={Boolean(passwordError)}
          aria-describedby={passwordError ? 'aviso-password-error' : undefined}
          className="bg-telemetry-base p-2 text-xs"
        />
        <PasswordStrengthMeter password={password} />
        {passwordError && (
          <p id="aviso-password-error" role="alert" className="text-[11px] text-telemetry-error mt-1">
            {passwordError}
          </p>
        )}
      </div>
      <div>
        <label htmlFor="confirmPassword" className="text-[11px] font-medium text-telemetry-text-muted block mb-1">
          Confirme a Senha
        </label>
        <PasswordInput
          id="confirmPassword"
          required
          minLength={6}
          disabled={disabled}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          onBlur={() => setConfirmTouched(true)}
          placeholder="••••••••"
          error={Boolean(confirmError)}
          aria-invalid={Boolean(confirmError)}
          aria-describedby={confirmError ? 'aviso-confirm-error' : undefined}
          className="bg-telemetry-base p-2 text-xs"
        />
        {confirmError && (
          <p id="aviso-confirm-error" role="alert" className="text-[11px] text-telemetry-error mt-1">
            {confirmError}
          </p>
        )}
      </div>
    </div>
  );
}
