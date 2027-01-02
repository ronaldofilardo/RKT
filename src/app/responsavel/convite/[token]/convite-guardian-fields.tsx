'use client';

import { FormField } from '@/components/ui/form-field';
import { maskCpf } from '@/lib/validators/masks';
import { validateCpfField } from '@/lib/validators/field-validators';

interface ConviteGuardianFieldsProps {
  guardianName: string;
  setGuardianName: (v: string) => void;
  guardianCpf: string;
  setGuardianCpf: (v: string) => void;
  relationship: string;
  setRelationship: (v: string) => void;
  preGuardianCpfMasked?: string | null;
}

const validateGuardianName = (v: string) =>
  v.trim().length < 3 ? 'Informe seu nome completo (mín. 3 caracteres)' : null;

export function ConviteGuardianFields({
  guardianName, setGuardianName,
  guardianCpf, setGuardianCpf,
  relationship, setRelationship,
  preGuardianCpfMasked,
}: ConviteGuardianFieldsProps) {
  return (
    <div className="bg-telemetry-elevated border border-telemetry-border/20 rounded-xl p-3.5 space-y-3">
      <div>
        <span className="text-xs font-semibold block text-telemetry-text-primary">
          Seus Dados Pessoais (Responsável Legal):
        </span>
        <p className="text-xs text-telemetry-text-muted mt-0.5">
          Insira seu nome completo e CPF para cruzamento e validação de segurança com o cadastro do clube.
        </p>
        {preGuardianCpfMasked && (
          <span className="inline-block mt-1 text-xs text-telemetry-blue bg-telemetry-blue/10 px-2 py-0.5 rounded font-sans tabular-nums">
            CPF cadastrado pelo clube: {preGuardianCpfMasked}
          </span>
        )}
      </div>

      <div className="space-y-2.5">
        <FormField
          id="guardianName"
          label="Nome Completo do Responsável *"
          value={guardianName}
          onChange={setGuardianName}
          validate={validateGuardianName}
          placeholder="Ex: João Carlos da Silva"
          required
          labelClassName="text-xs font-medium text-telemetry-text-muted"
          className="bg-telemetry-base"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <FormField
            id="guardianCpf"
            label="CPF do Responsável *"
            value={guardianCpf}
            onChange={setGuardianCpf}
            mask={maskCpf}
            validate={validateCpfField}
            inputMode="numeric"
            placeholder="000.000.000-00"
            required
            labelClassName="text-xs font-medium text-telemetry-text-muted"
            className="bg-telemetry-base font-sans tabular-nums"
          />

          <div>
            <label htmlFor="relationship" className="text-xs font-medium text-telemetry-text-muted block mb-1">
              Grau de Parentesco <span className="text-telemetry-purple">*</span>
            </label>
            <select
              id="relationship"
              value={relationship}
              onChange={(e) => setRelationship(e.target.value)}
              className="w-full min-h-[44px] bg-telemetry-base border border-telemetry-border/30 rounded-lg px-3 py-2 text-base sm:text-sm text-telemetry-text-primary focus-visible:border-telemetry-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue"
            >
              <option value="PAI">Pai</option>
              <option value="MAE">Mãe</option>
              <option value="TUTOR_LEGAL">Tutor(a) Legal</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
