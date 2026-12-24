'use client';

import { useEffect, useState } from 'react';
import type { DependentSummary } from '@/app/api/guardians/me/dependents/dependents-read.logic';
import type { EntitySearchItem } from '@/app/api/entities/search/entities-search.logic';
import { GuardianEntityCombobox } from './guardian-entity-combobox';

function formatIndicateFeedback(resOk: boolean, json: Record<string, unknown>, dependentName: string, targetName: string): string {
  if (!resOk) return (typeof json.message === 'string' && json.message) || 'Erro ao solicitar vínculo.';
  const data = json.data as { alreadyExists?: boolean; status?: string } | undefined;
  if (data?.alreadyExists && data.status === 'ACTIVE') return `${dependentName} já possui vínculo ativo com ${targetName}.`;
  if (data?.alreadyExists && data.status === 'PENDING') return `Já existe solicitação pendente de ${dependentName} para ${targetName}.`;
  return `Solicitação enviada para ${targetName} (${dependentName}). Acompanhe na aba Avisos.`;
}

export function GuardianLinkRequestSection({ dependents }: { dependents: DependentSummary[] }) {
  const [playerId, setPlayerId] = useState(dependents[0]?.playerId ?? '');
  const [selectedEntity, setSelectedEntity] = useState<EntitySearchItem | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (dependents.length > 0 && !dependents.some((d) => d.playerId === playerId)) {
      setPlayerId(dependents[0].playerId);
    }
  }, [dependents, playerId]);

  const selected = dependents.find((d) => d.playerId === playerId) ?? dependents[0];
  if (!selected) return null;

  const handleRequest = async () => {
    if (!selectedEntity) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/guardians/me/indicate-staff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId: selected.playerId, indication: { kind: selectedEntity.kind, targetId: selectedEntity.id } }),
      });
      const json = await res.json();
      setFeedback(formatIndicateFeedback(res.ok, json, selected.name, selectedEntity.name));
      if (res.ok) setSelectedEntity(null);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="bg-telemetry-card border border-telemetry-border/30 rounded-2xl p-5 space-y-3 shadow-sm">
      <div>
        <h3 className="text-sm font-bold text-telemetry-text-primary">Solicitar Vínculo a Clube ou Treinador</h3>
        <p className="text-xs text-telemetry-text-muted">Solicite o ingresso de qualquer dependente em um ou mais clubes/treinadores.</p>
      </div>
      {!selected.consents.DATA && (
        <p className="text-xs text-amber-400">O consentimento DATA precisa estar ativo para que o clube ou treinador aceite a solicitação.</p>
      )}
      {dependents.length > 1 && (
        <select value={selected.playerId} onChange={(e) => setPlayerId(e.target.value)} className="w-full rounded-lg border border-telemetry-border/40 bg-telemetry-surface px-3 py-2 text-xs text-telemetry-text-primary">
          {dependents.map((d) => <option key={d.playerId} value={d.playerId}>{d.name}</option>)}
        </select>
      )}
      <div className="flex flex-col sm:flex-row gap-2">
        <GuardianEntityCombobox selected={selectedEntity} onSelect={setSelectedEntity} disabled={submitting} />
        <button
          type="button"
          onClick={handleRequest}
          disabled={!selectedEntity || submitting}
          className="px-3.5 py-2 rounded-lg bg-telemetry-blue text-white text-xs font-semibold disabled:opacity-50 whitespace-nowrap"
        >
          {submitting ? 'Enviando...' : 'Solicitar vínculo'}
        </button>
      </div>
      {feedback && <p className="text-xs text-telemetry-blue-light">{feedback}</p>}
    </section>
  );
}
