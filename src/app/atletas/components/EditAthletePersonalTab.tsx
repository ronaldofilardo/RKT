'use client';

import React, { useState } from 'react';
import { maskCpf } from '@/lib/validators/masks';
import { validateCpfField } from '@/lib/validators/field-validators';
import type { AthleteForm } from '../types';
import { EditAthleteBirthDateField } from './EditAthleteBirthDateField';
import { EditAthleteGuardianFields } from './EditAthleteGuardianFields';

interface EditAthletePersonalTabProps {
  form: AthleteForm;
  setForm: React.Dispatch<React.SetStateAction<AthleteForm>>;
  saving: boolean;
  age?: number | null;
  /** Maioridade civil (data completa). Sem ela, `age` (por ano) não decide. */
  isCivilMinor?: boolean;
  showCpf?: boolean;
  cpfRequired?: boolean;
  guardianImmutable?: boolean;
}

const validateName = (v: string) => (v.trim().length < 2 ? 'Informe o nome (mín. 2 caracteres)' : null);

export function EditAthletePersonalTab({
  form, setForm, saving, age, isCivilMinor, showCpf = true, cpfRequired = false, guardianImmutable = false,
}: EditAthletePersonalTabProps) {
  const [nameError, setNameError] = useState<string | null>(null);
  const [cpfError, setCpfError] = useState<string | null>(null);
  const isMinorAthlete = isCivilMinor ?? true;
  const checkCpf = (v: string) => (cpfRequired || v.trim() ? validateCpfField(v) : null);

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label htmlFor="edit-athlete-name" className="block text-xs font-medium text-telemetry-text-primary mb-1">
            Nome completo <span className="text-telemetry-error">*</span>
          </label>
          <input
            id="edit-athlete-name" type="text" required value={form.name}
            onChange={(e) => { const v = e.target.value; setForm((p) => ({ ...p, name: v })); if (nameError) setNameError(validateName(v)); }}
            onBlur={() => setNameError(validateName(form.name))} disabled={saving} placeholder="Nome completo do atleta"
            aria-invalid={Boolean(nameError)} aria-describedby={nameError ? 'edit-athlete-name-error' : undefined}
            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 bg-telemetry-elevated text-telemetry-text-primary text-sm ${nameError ? 'border-telemetry-error focus:ring-telemetry-error/40' : 'border-telemetry-border/10 focus:ring-telemetry-volt focus:border-telemetry-volt'}`}
          />
          {nameError && <p id="edit-athlete-name-error" role="alert" className="text-xs text-telemetry-error mt-1">{nameError}</p>}
        </div>

        <div>
          <label htmlFor="edit-athlete-nickname" className="block text-xs font-medium text-telemetry-text-primary mb-1">
            Apelido (nickname) <span className="text-telemetry-text-muted">(opcional)</span>
          </label>
          <input
            id="edit-athlete-nickname" type="text" value={form.nickname || ''}
            onChange={(e) => setForm((p) => ({ ...p, nickname: e.target.value }))} disabled={saving} placeholder="Ex: juca"
            className="w-full px-3 py-2 border border-telemetry-border/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-telemetry-volt focus:border-telemetry-volt bg-telemetry-elevated text-telemetry-text-primary text-sm"
          />
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
        {showCpf && (
          <div className="flex-1 min-w-[130px]">
            <label htmlFor="edit-athlete-cpf" className="block text-xs font-medium text-telemetry-text-primary mb-1">
              CPF{cpfRequired ? <span className="text-telemetry-error"> *</span> : ' (opcional)'}
            </label>
            <input
              id="edit-athlete-cpf" type="text" required={cpfRequired} value={form.cpf}
              onChange={(e) => { const v = maskCpf(e.target.value); setForm((p) => ({ ...p, cpf: v })); if (cpfError) setCpfError(checkCpf(v)); }}
              onBlur={() => setCpfError(checkCpf(form.cpf || ''))} disabled={saving} placeholder="000.000.000-00"
              aria-invalid={Boolean(cpfError)} aria-describedby={cpfError ? 'edit-athlete-cpf-error' : undefined}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 bg-telemetry-elevated text-telemetry-text-primary text-sm ${cpfError ? 'border-telemetry-error focus:ring-telemetry-error/40' : 'border-telemetry-border/10 focus:ring-telemetry-volt focus:border-telemetry-volt'}`}
            />
            {cpfError && <p id="edit-athlete-cpf-error" role="alert" className="text-xs text-telemetry-error mt-1">{cpfError}</p>}
          </div>
        )}

        <div className="w-full sm:w-24 shrink-0">
          <label htmlFor="edit-athlete-gender" className="block text-xs font-medium text-telemetry-text-primary mb-1">Sexo</label>
          <select
            id="edit-athlete-gender" value={form.gender} onChange={(e) => setForm((p) => ({ ...p, gender: e.target.value }))} disabled={saving}
            className="w-full px-2 py-2 border border-telemetry-border/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-telemetry-volt bg-telemetry-elevated text-telemetry-text-primary text-xs"
          >
            <option value="">Sel.</option>
            <option value="MALE">Masc.</option>
            <option value="FEMALE">Fem.</option>
          </select>
        </div>

        <div className="shrink-0">
          <EditAthleteBirthDateField form={form} setForm={setForm} saving={saving} age={age} />
        </div>
      </div>

      {isMinorAthlete && (
        <EditAthleteGuardianFields form={form} setForm={setForm} saving={saving} immutable={guardianImmutable} />
      )}
    </div>
  );
}
