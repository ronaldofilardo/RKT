'use client';

import { maskCpf } from '@/lib/validators/masks';
import type { DependentRelationship } from '@/schemas/guardian-dependent';

interface AddDependentFieldsProps {
  minorName: string;
  setMinorName: (v: string) => void;
  minorBirthDate: string;
  setMinorBirthDate: (v: string) => void;
  minorCpf: string;
  setMinorCpf: (v: string) => void;
  relationship: DependentRelationship;
  setRelationship: (v: DependentRelationship) => void;
  isAdult?: boolean;
}

const MINOR_OPTIONS: Array<{ value: DependentRelationship; label: string }> = [
  { value: 'PAI', label: 'Pai' },
  { value: 'MAE', label: 'Mãe' },
  { value: 'TUTOR_LEGAL', label: 'Tutor Legal' },
];

const ADULT_OPTIONS: Array<{ value: DependentRelationship; label: string }> = [
  { value: 'CONJUGE', label: 'Cônjuge / Esposo(a)' },
  { value: 'FILHO_MAIOR', label: 'Filho(a) maior de 18 anos' },
  { value: 'PAI_MAE', label: 'Pai / Mãe' },
  { value: 'OUTRO_FAMILIAR', label: 'Outro familiar' },
];

export function AddDependentFields({
  minorName, setMinorName, minorBirthDate, setMinorBirthDate,
  minorCpf, setMinorCpf, relationship, setRelationship, isAdult = false,
}: AddDependentFieldsProps) {
  const options = isAdult ? ADULT_OPTIONS : MINOR_OPTIONS;
  const personLabel = isAdult ? 'beneficiário' : 'menor';

  return (
    <>
      <div>
        <label htmlFor="dep-name" className="block text-xs font-medium text-telemetry-text-muted mb-1">
          Nome completo do {personLabel} *
        </label>
        <input id="dep-name" required minLength={3} value={minorName} onChange={(e) => setMinorName(e.target.value)} className="w-full min-h-[44px] rounded-lg border border-telemetry-border/40 bg-telemetry-surface px-3 py-2.5 text-base sm:text-sm text-telemetry-text-primary" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label htmlFor="dep-birth" className="block text-xs font-medium text-telemetry-text-muted mb-1">Data de nascimento *</label>
          <input id="dep-birth" type="date" required value={minorBirthDate} onChange={(e) => setMinorBirthDate(e.target.value)} className="w-full min-h-[44px] rounded-lg border border-telemetry-border/40 bg-telemetry-surface px-3 py-2.5 text-base sm:text-sm text-telemetry-text-primary" />
        </div>
        <div>
          <label htmlFor="dep-rel" className="block text-xs font-medium text-telemetry-text-muted mb-1">Parentesco *</label>
          <select id="dep-rel" value={relationship} onChange={(e) => setRelationship(e.target.value as DependentRelationship)} className="w-full min-h-[44px] rounded-lg border border-telemetry-border/40 bg-telemetry-surface px-3 py-2.5 text-base sm:text-sm text-telemetry-text-primary">
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label htmlFor="dep-cpf" className="block text-xs font-medium text-telemetry-text-muted mb-1">
          CPF do {personLabel} (opcional)
        </label>
        <input id="dep-cpf" value={minorCpf} onChange={(e) => setMinorCpf(maskCpf(e.target.value))} inputMode="numeric" placeholder="000.000.000-00" className="w-full min-h-[44px] rounded-lg border border-telemetry-border/40 bg-telemetry-surface px-3 py-2.5 text-base sm:text-sm text-telemetry-text-primary" />
      </div>
    </>
  );
}
