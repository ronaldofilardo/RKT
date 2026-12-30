'use client';

import React, { useState } from 'react';
import type { AthleteForm } from '../types';
import { maskCpf, maskPhone } from '@/lib/validators/masks';
import { validateCpfField, validatePhoneField } from '@/lib/validators/field-validators';

interface EditAthleteGuardianFieldsProps {
  form: AthleteForm;
  setForm: React.Dispatch<React.SetStateAction<AthleteForm>>;
  saving: boolean;
  immutable?: boolean;
}

const inputCls = (hasErr: boolean) =>
  `w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 bg-telemetry-elevated text-telemetry-text-primary text-sm disabled:opacity-75 disabled:cursor-not-allowed ${
    hasErr ? 'border-telemetry-error focus:ring-telemetry-error/40' : 'border-telemetry-border/20 focus:ring-telemetry-volt'
  }`;

export function EditAthleteGuardianFields({
  form, setForm, saving, immutable = false,
}: EditAthleteGuardianFieldsProps) {
  const [cpfError, setCpfError] = useState<string | null>(null);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const isLocked = saving || immutable;
  const checkCpf = (v: string) => (!immutable ? validateCpfField(v) : null);
  const checkPhone = (v: string) => (!immutable && v.trim() ? validatePhoneField(v) : null);

  return (
    <div className="bg-telemetry-elevated/40 border border-telemetry-border/30 rounded-xl p-3.5 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-telemetry-blue uppercase tracking-wide">
          Responsável Legal (Atleta Menor de Idade)
        </span>
        {immutable && (
          <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-telemetry-volt/15 text-telemetry-volt border border-telemetry-volt/30">
            Consentimento Confirmado (Imutável)
          </span>
        )}
      </div>
      <p className={immutable ? 'text-[11px] text-telemetry-text-primary font-medium bg-telemetry-volt/10 border border-telemetry-volt/30 rounded-lg p-2' : 'text-[11px] text-telemetry-text-muted'}>
        {immutable
          ? 'Consentimento certificado sob ECA Digital e LGPD. Os dados do responsável legal não podem ser alterados pelo clube.'
          : 'O cadastro de menores exige os dados do responsável que autorizou a inscrição.'}
      </p>
      <div>
        <label htmlFor="edit-guardian-name" className="block text-xs font-medium text-telemetry-text-primary mb-1">
          Nome do Responsável {!immutable && <span className="text-telemetry-error">*</span>}
        </label>
        <input
          id="edit-guardian-name" type="text" required={!immutable} value={form.guardianName || ''}
          onChange={(e) => setForm((p) => ({ ...p, guardianName: e.target.value }))} disabled={isLocked}
          placeholder="Nome completo do pai, mãe ou tutor" className={inputCls(false)}
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="edit-guardian-cpf" className="block text-xs font-medium text-telemetry-text-primary mb-1">
            CPF do Responsável {!immutable && <span className="text-telemetry-error">*</span>}
          </label>
          <input
            id="edit-guardian-cpf" type="text" required={!immutable} value={form.guardianCpf || ''}
            onChange={(e) => { const v = maskCpf(e.target.value); setForm((p) => ({ ...p, guardianCpf: v })); if (cpfError) setCpfError(checkCpf(v)); }}
            onBlur={() => setCpfError(checkCpf(form.guardianCpf || ''))} disabled={isLocked}
            placeholder="000.000.000-00" aria-invalid={Boolean(cpfError)} aria-describedby={cpfError ? 'edit-guardian-cpf-error' : undefined}
            className={inputCls(Boolean(cpfError))}
          />
          {cpfError && <p id="edit-guardian-cpf-error" role="alert" className="text-[11px] text-telemetry-error mt-1">{cpfError}</p>}
        </div>
        <div>
          <label htmlFor="edit-guardian-phone" className="block text-xs font-medium text-telemetry-text-primary mb-1">
            Telefone do Responsável
          </label>
          <input
            id="edit-guardian-phone" type="tel" value={form.guardianPhone || ''}
            onChange={(e) => { const v = maskPhone(e.target.value); setForm((p) => ({ ...p, guardianPhone: v })); if (phoneError) setPhoneError(checkPhone(v)); }}
            onBlur={() => setPhoneError(checkPhone(form.guardianPhone || ''))} disabled={isLocked}
            placeholder="(00) 00000-0000" aria-invalid={Boolean(phoneError)} aria-describedby={phoneError ? 'edit-guardian-phone-error' : undefined}
            className={inputCls(Boolean(phoneError))}
          />
          {phoneError && <p id="edit-guardian-phone-error" role="alert" className="text-[11px] text-telemetry-error mt-1">{phoneError}</p>}
        </div>
      </div>
      <div>
        <label htmlFor="edit-guardian-contact" className="block text-xs font-medium text-telemetry-text-primary mb-1">
          Grau de Parentesco / Contato Adicional
        </label>
        <input
          id="edit-guardian-contact" type="text" value={form.guardianContact || ''}
          onChange={(e) => setForm((p) => ({ ...p, guardianContact: e.target.value }))} disabled={isLocked}
          placeholder="Ex: Mãe, Pai, Tutor legal" className={inputCls(false)}
        />
      </div>
    </div>
  );
}
