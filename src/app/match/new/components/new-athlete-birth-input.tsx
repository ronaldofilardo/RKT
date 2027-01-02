'use client';

import React, { useEffect, useState } from 'react';
import type { AthleteForm } from '@/app/atletas/types';
import { formatBirthDateDisplay, parseBirthDateInput, validateBirthDateParts } from '@/lib/validators/birthdate-mask';
import { fieldIds } from './new-athlete-modal-form.types';

type BirthField = keyof Pick<AthleteForm, 'birthDay' | 'birthMonth' | 'birthYear'>;

interface BirthDateFieldsProps {
  form: AthleteForm;
  submitting: boolean;
  onChange: (field: BirthField, value: string) => void;
}

export function BirthDateFields({ form, submitting, onChange }: BirthDateFieldsProps) {
  const [text, setText] = useState(() => formatBirthDateDisplay(form.birthDay, form.birthMonth, form.birthYear));
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    const expected = formatBirthDateDisplay(form.birthDay, form.birthMonth, form.birthYear);
    setText((prev) => (parseBirthDateInput(prev).display === expected ? prev : expected));
  }, [form.birthDay, form.birthMonth, form.birthYear]);

  const error = touched ? validateBirthDateParts(form.birthDay, form.birthMonth, form.birthYear) : null;
  const errorId = `${fieldIds.birthDay}-error`;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const parsed = parseBirthDateInput(e.target.value);
    setText(parsed.display);
    onChange('birthDay', parsed.birthDay);
    onChange('birthMonth', parsed.birthMonth);
    onChange('birthYear', parsed.birthYear);
  };

  return (
    <div>
      <input
        id={fieldIds.birthDay}
        type="text"
        inputMode="numeric"
        aria-label="Data de Nascimento"
        value={text}
        onChange={handleChange}
        onBlur={() => setTouched(true)}
        disabled={submitting}
        placeholder="DD/MM/AAAA"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={`w-40 px-3 py-2 border-2 rounded-lg focus:outline-none focus:ring-2 bg-telemetry-elevated text-telemetry-text-primary placeholder-telemetry-text-muted/50 text-center text-sm tabular-nums ${
          error ? 'border-telemetry-error focus:ring-telemetry-error/40' : 'border-telemetry-border/10 focus:ring-telemetry-volt focus:border-telemetry-volt'
        }`}
      />
      {error && (
        <p id={errorId} role="alert" className="text-xs text-telemetry-error mt-1">
          {error}
        </p>
      )}
    </div>
  );
}
