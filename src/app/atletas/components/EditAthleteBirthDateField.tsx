'use client';

import React, { useEffect, useState } from 'react';
import { formatBirthDateDisplay, parseBirthDateInput, validateBirthDateParts } from '@/lib/validators/birthdate-mask';
import type { AthleteForm } from '../types';
import { AthleteAgeDisplay } from './AthleteAgeDisplay';

interface EditAthleteBirthDateFieldProps {
  form: AthleteForm;
  setForm: React.Dispatch<React.SetStateAction<AthleteForm>>;
  saving: boolean;
  age?: number | null;
  className?: string;
}

export function EditAthleteBirthDateField({ form, setForm, saving, age, className }: EditAthleteBirthDateFieldProps) {
  const [text, setText] = useState(() => formatBirthDateDisplay(form.birthDay, form.birthMonth, form.birthYear));
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    const expected = formatBirthDateDisplay(form.birthDay, form.birthMonth, form.birthYear);
    setText((prev) => (parseBirthDateInput(prev).display === expected ? prev : expected));
  }, [form.birthDay, form.birthMonth, form.birthYear]);

  const error = touched ? validateBirthDateParts(form.birthDay, form.birthMonth, form.birthYear) : null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const parsed = parseBirthDateInput(e.target.value);
    setText(parsed.display);
    setForm((p) => ({ ...p, birthDay: parsed.birthDay, birthMonth: parsed.birthMonth, birthYear: parsed.birthYear }));
  };

  return (
    <div className={className}>
      <label htmlFor="edit-athlete-birthday" className="block text-xs font-medium text-telemetry-text-primary mb-1">
        Data de Nascimento
      </label>
      <div className="flex items-center gap-1.5 flex-wrap">
        <input
          id="edit-athlete-birthday" type="text" inputMode="numeric" value={text}
          onChange={handleChange} onBlur={() => setTouched(true)}
          disabled={saving} placeholder="DD/MM/AAAA"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'edit-athlete-birthday-error' : undefined}
          className={`w-32 px-2.5 py-2 border rounded-lg focus:outline-none focus:ring-2 bg-telemetry-elevated text-telemetry-text-primary placeholder-telemetry-text-muted/50 text-center text-xs tabular-nums ${
            error ? 'border-telemetry-error focus:ring-telemetry-error/40' : 'border-telemetry-border/10 focus:ring-telemetry-volt'
          }`}
        />
        <AthleteAgeDisplay birthYear={form.birthYear} birthMonth={form.birthMonth} birthDay={form.birthDay} age={age} className="ml-1" />
      </div>
      {error && (
        <p id="edit-athlete-birthday-error" role="alert" className="text-xs text-telemetry-error mt-1">
          {error}
        </p>
      )}
    </div>
  );
}

