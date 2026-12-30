'use client';

import type { ExemptionCombineMode } from '@/core/billing/exemption-policy.types';

interface ExemptionCombineSelectorProps {
  value: ExemptionCombineMode;
  onChange: (mode: ExemptionCombineMode) => void;
}

const OPTIONS: Array<{ id: ExemptionCombineMode; badge: string; title: string; desc: string }> = [
  {
    id: 'OR',
    badge: 'OU',
    title: 'O que vencer primeiro',
    desc: 'Encerra (ou pausa o ciclo) ao atingir o prazo OU o limite de partidas.',
  },
  {
    id: 'AND',
    badge: 'E',
    title: 'Até ambos encerrarem',
    desc: 'Mantém acesso enquanto restar prazo OU partidas (prazo finito + pacote total).',
  },
];

export function ExemptionCombineSelector({ value, onChange }: ExemptionCombineSelectorProps) {
  return (
    <div className="my-1 p-2.5 rounded-lg bg-telemetry-elevated/50 border border-telemetry-border/30 space-y-2">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-telemetry-text-muted">
        Regra entre Prazo e Partidas
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2" role="radiogroup" aria-label="Regra entre prazo e partidas">
        {OPTIONS.map((opt) => {
          const active = value === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(opt.id)}
              className={`text-left p-2 rounded-lg border text-xs transition-colors cursor-pointer ${
                active
                  ? 'border-telemetry-volt/60 bg-telemetry-volt/10 text-telemetry-text-primary'
                  : 'border-telemetry-border/30 bg-telemetry-card text-telemetry-text-muted hover:border-telemetry-border/60'
              }`}
            >
              <span className="flex items-center gap-1.5 font-semibold text-telemetry-text-primary">
                <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${active ? 'bg-telemetry-volt text-telemetry-base' : 'bg-telemetry-elevated text-telemetry-text-muted'}`}>
                  {opt.badge}
                </span>
                {opt.title}
              </span>
              <span className="block text-[11px] mt-1 leading-snug">{opt.desc}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
