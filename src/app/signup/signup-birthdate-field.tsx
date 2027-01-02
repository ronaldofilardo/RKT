'use client';

import { useState } from 'react';
import { isMinor } from '@/core/access/age';

interface SignupBirthdateFieldProps {
  value: string;
  onChange: (value: string) => void;
  error?: string | null;
}

export function SignupBirthdateField({ value, onChange, error }: SignupBirthdateFieldProps) {
  const [touched, setTouched] = useState(false);
  const todayIso = new Date().toISOString().split('T')[0];

  let localError: string | null = null;
  if (touched && !value) localError = 'Informe a data de nascimento do atleta';
  else if (value && value > todayIso) localError = 'A data de nascimento não pode ser futura';

  const displayError = error ?? localError;
  const birth = value && value <= todayIso ? new Date(`${value}T12:00:00`) : null;
  const minorDetected = Boolean(birth && !Number.isNaN(birth.getTime()) && isMinor(birth, new Date()));

  return (
    <div>
      <label htmlFor="signup-athlete-birthdate" className="block text-xs font-medium text-telemetry-text-muted mb-1">
        Data de nascimento do atleta <span className="text-telemetry-error">*</span>
      </label>
      <input
        id="signup-athlete-birthdate"
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={() => setTouched(true)}
        max={todayIso}
        aria-invalid={Boolean(displayError)}
        aria-describedby={displayError ? 'signup-birthdate-error' : undefined}
        className={`w-full border rounded-lg p-3 text-sm bg-telemetry-base text-telemetry-text-primary focus:outline-none focus:ring-2 ${
          displayError
            ? 'border-telemetry-error focus:ring-telemetry-error/40'
            : 'border-telemetry-border/30 focus:ring-telemetry-blue'
        }`}
      />
      {displayError && (
        <p id="signup-birthdate-error" role="alert" className="text-xs text-telemetry-error mt-1">
          {displayError}
        </p>
      )}
      {minorDetected && !displayError && (
        <p
          role="status"
          className="text-xs text-telemetry-alert mt-1.5 bg-telemetry-alert/10 border border-telemetry-alert/30 rounded-lg px-2.5 py-1.5"
        >
          Menor de 18 anos detectado: após criar a conta, será necessário o consentimento do responsável legal (ECA Digital).
        </p>
      )}
    </div>
  );
}
