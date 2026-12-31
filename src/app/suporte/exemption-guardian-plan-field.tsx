'use client';

import type { GrantedGuardianPlanTier } from '@/core/billing/exemption-policy.types';

interface ExemptionGuardianPlanFieldProps {
  value: GrantedGuardianPlanTier | '';
  isBasicGuardian: boolean;
  onChange: (plan: GrantedGuardianPlanTier) => void;
}

const PLAN_OPTIONS: Array<{ id: GrantedGuardianPlanTier; title: string; desc: string }> = [
  {
    id: 'RESPONSAVEL_PRO',
    title: 'Responsável Pro',
    desc: 'Libera criação e anotação de partidas para o responsável.',
  },
  {
    id: 'FAMILY',
    title: 'Família',
    desc: 'Responsável + Atleta Pro incluído para até 3 dependentes (franquia de partidas compartilhada).',
  },
];

export function ExemptionGuardianPlanField({
  value,
  isBasicGuardian,
  onChange,
}: ExemptionGuardianPlanFieldProps) {
  return (
    <div className="p-2.5 rounded-lg bg-telemetry-blue/10 border border-telemetry-blue/30 space-y-2">
      <p className="text-[11px] font-semibold text-telemetry-blue-light">
        {isBasicGuardian
          ? 'Conta Básica não anota partidas. Escolha o plano ativado durante a isenção (obrigatório):'
          : 'Plano de Responsável coberto pela isenção:'}
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {PLAN_OPTIONS.map((opt) => {
          const checked = value === opt.id;
          const inputId = `exemption-guardian-plan-${opt.id.toLowerCase()}`;
          return (
            <div
              key={opt.id}
              className={`flex items-start gap-2 p-2 rounded-lg border text-xs transition-colors ${
                checked
                  ? 'border-telemetry-volt/60 bg-telemetry-volt/10 text-telemetry-text-primary'
                  : 'border-telemetry-border/30 bg-telemetry-card text-telemetry-text-muted'
              }`}
            >
              <input
                id={inputId}
                type="radio"
                name="grantedPlanTier"
                value={opt.id}
                checked={checked}
                onChange={() => onChange(opt.id)}
                className="mt-0.5 cursor-pointer"
              />
              <label htmlFor={inputId} className="cursor-pointer flex-1">
                <span className="block font-semibold text-telemetry-text-primary">{opt.title}</span>
                <span className="block text-[11px] leading-snug">{opt.desc}</span>
              </label>
            </div>
          );
        })}
      </div>
    </div>
  );
}
