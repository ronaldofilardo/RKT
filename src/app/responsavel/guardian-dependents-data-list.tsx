'use client';

import type { DependentSummary } from '@/app/api/guardians/me/dependents/dependents-read.logic';
import { GuardianDependentDataCard } from './guardian-dependent-data-card';

interface GuardianDependentsDataListProps {
  dependents: DependentSummary[];
  onDependentUpdated?: () => void;
}

export function GuardianDependentsDataList({ dependents, onDependentUpdated }: GuardianDependentsDataListProps) {
  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-base font-semibold text-telemetry-text-primary">Dados dos Dependentes</h2>
        <p className="text-xs text-telemetry-text-muted">
          Você pode atualizar nome e apelido dos dependentes menores. CPF e data de nascimento não são editáveis.
        </p>
      </div>

      {dependents.length === 0 ? (
        <p className="rounded-xl border border-white/10 bg-telemetry-card p-4 text-sm text-telemetry-text-muted">
          Nenhum dependente vinculado ativo no momento.
        </p>
      ) : (
        <div className="space-y-4">
          {dependents.map((dependent) => (
            <GuardianDependentDataCard
              key={dependent.playerId}
              dependent={dependent}
              onUpdated={onDependentUpdated}
            />
          ))}
        </div>
      )}
    </section>
  );
}
