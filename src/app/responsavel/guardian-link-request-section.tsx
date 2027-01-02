'use client';

import { useEffect, useState } from 'react';
import type { DependentSummary } from '@/app/api/guardians/me/dependents/dependents-read.logic';
import type { EntitySearchItem } from '@/app/api/entities/search/entities-search.logic';
import { GuardianEntityCombobox } from './guardian-entity-combobox';
import { indicateStaffForDependent } from './guardian-actions.api';

function formatIndicateFeedback(resOk: boolean, json: Record<string, unknown>, dependentName: string, targetName: string): string {
  if (!resOk) return (typeof json.message === 'string' && json.message) || 'Erro ao solicitar vínculo.';
  const data = json.data as { alreadyExists?: boolean; status?: string } | undefined;
  if (data?.alreadyExists && data.status === 'ACTIVE') return `${dependentName} já possui vínculo ativo com ${targetName}.`;
  if (data?.alreadyExists && data.status === 'PENDING') return `Já existe solicitação pendente de ${dependentName} para ${targetName}.`;
  return `Solicitação enviada para ${targetName} (${dependentName}). Acompanhe na aba Avisos.`;
}

function isDependentUnlinked(dependent: DependentSummary): boolean {
  if (dependent.isAdultBeneficiary) return false;
  return dependent.acceptedLinks ? dependent.acceptedLinks.length === 0 : !dependent.trainingCenterId;
}

export function GuardianLinkRequestSection({ dependents }: { dependents: DependentSummary[] }) {
  const unlinkedDependents = dependents.filter(isDependentUnlinked);
  const [playerId, setPlayerId] = useState(unlinkedDependents[0]?.playerId ?? '');
  const [selectedEntity, setSelectedEntity] = useState<EntitySearchItem | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (unlinkedDependents.length > 0 && !unlinkedDependents.some((d) => d.playerId === playerId)) {
      setPlayerId(unlinkedDependents[0].playerId);
    }
  }, [unlinkedDependents, playerId]);

  const selected = unlinkedDependents.find((d) => d.playerId === playerId) ?? unlinkedDependents[0];
  if (!selected) return null;

  const handleRequest = async () => {
    if (!selectedEntity) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const result = await indicateStaffForDependent({
        playerId: selected.playerId,
        indication: { kind: selectedEntity.kind, targetId: selectedEntity.id },
      });
      setFeedback(formatIndicateFeedback(result.ok, result.json, selected.name, selectedEntity.name));
      if (result.ok) setSelectedEntity(null);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="bg-telemetry-card border border-telemetry-border/20 rounded-2xl p-5 space-y-3">
      <div className="space-y-1">
        <h3 className="text-sm font-semibold text-telemetry-text-primary">Solicitar Vínculo a Clube ou Treinador</h3>
        <p className="text-xs text-telemetry-text-muted leading-relaxed">
          Solicite o ingresso de{' '}
          <strong className="inline-block uppercase font-bold tracking-wide text-telemetry-volt bg-telemetry-volt/15 border border-telemetry-volt/30 px-1.5 py-0.5 rounded">
            {selected.name}
          </strong>{' '}
          em um clube ou treinador particular (um vínculo ativo por dependente).
        </p>
      </div>
      {!selected.consents.DATA && (
        <p className="text-xs text-amber-400">O consentimento DATA precisa estar ativo para que o clube ou treinador aceite a solicitação.</p>
      )}
      {unlinkedDependents.length > 1 && (
        <select value={selected.playerId} onChange={(e) => setPlayerId(e.target.value)} className="w-full rounded-lg border border-telemetry-border/30 bg-telemetry-surface px-3 py-2 text-xs font-semibold uppercase text-telemetry-volt focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue/60">
          {unlinkedDependents.map((d) => <option key={d.playerId} value={d.playerId}>{d.name.toUpperCase()}</option>)}
        </select>
      )}
      <div className="flex flex-col sm:flex-row gap-2">
        <GuardianEntityCombobox selected={selectedEntity} onSelect={setSelectedEntity} disabled={submitting} />
        <button
          type="button"
          onClick={handleRequest}
          disabled={!selectedEntity || submitting}
          className="px-4 py-2 rounded-lg bg-telemetry-blue hover:bg-telemetry-blue/90 text-white text-xs font-semibold transition-colors disabled:opacity-50 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue/60"
        >
          {submitting ? 'Enviando...' : 'Solicitar vínculo'}
        </button>
      </div>
      {feedback && <p className="text-xs text-telemetry-blue-light">{feedback}</p>}
    </section>
  );
}
