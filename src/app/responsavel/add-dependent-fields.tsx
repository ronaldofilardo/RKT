'use client';

import { maskCpf } from '@/lib/validators/masks';

interface AddDependentFieldsProps {
  minorName: string;
  setMinorName: (v: string) => void;
  minorBirthDate: string;
  setMinorBirthDate: (v: string) => void;
  minorCpf: string;
  setMinorCpf: (v: string) => void;
  relationship: 'PAI' | 'MAE' | 'TUTOR_LEGAL';
  setRelationship: (v: 'PAI' | 'MAE' | 'TUTOR_LEGAL') => void;
}

export function AddDependentFields({
  minorName, setMinorName, minorBirthDate, setMinorBirthDate,
  minorCpf, setMinorCpf, relationship, setRelationship,
}: AddDependentFieldsProps) {
  return (
    <>
      <div>
        <label htmlFor="dep-name" className="block text-xs font-medium text-telemetry-text-muted mb-1">Nome completo do menor *</label>
        <input id="dep-name" required minLength={3} value={minorName} onChange={(e) => setMinorName(e.target.value)} className="w-full rounded-lg border border-telemetry-border/40 bg-telemetry-surface px-3 py-2 text-xs text-telemetry-text-primary" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label htmlFor="dep-birth" className="block text-xs font-medium text-telemetry-text-muted mb-1">Data de nascimento *</label>
          <input id="dep-birth" type="date" required value={minorBirthDate} onChange={(e) => setMinorBirthDate(e.target.value)} className="w-full rounded-lg border border-telemetry-border/40 bg-telemetry-surface px-3 py-2 text-xs text-telemetry-text-primary" />
        </div>
        <div>
          <label htmlFor="dep-rel" className="block text-xs font-medium text-telemetry-text-muted mb-1">Parentesco *</label>
          <select id="dep-rel" value={relationship} onChange={(e) => setRelationship(e.target.value as 'PAI' | 'MAE' | 'TUTOR_LEGAL')} className="w-full rounded-lg border border-telemetry-border/40 bg-telemetry-surface px-3 py-2 text-xs text-telemetry-text-primary">
            <option value="PAI">Pai</option>
            <option value="MAE">Mãe</option>
            <option value="TUTOR_LEGAL">Tutor Legal</option>
          </select>
        </div>
      </div>
      <div>
        <label htmlFor="dep-cpf" className="block text-xs font-medium text-telemetry-text-muted mb-1">CPF do menor (opcional)</label>
        <input id="dep-cpf" value={minorCpf} onChange={(e) => setMinorCpf(maskCpf(e.target.value))} inputMode="numeric" placeholder="000.000.000-00" className="w-full rounded-lg border border-telemetry-border/40 bg-telemetry-surface px-3 py-2 text-xs text-telemetry-text-primary" />
      </div>
    </>
  );
}
