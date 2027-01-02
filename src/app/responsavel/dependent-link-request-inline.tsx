'use client';

import { useState } from 'react';
import type { DependentSummary } from '@/app/api/guardians/me/dependents/dependents-read.logic';
import type { EntitySearchItem } from '@/app/api/entities/search/entities-search.logic';
import { GuardianEntityCombobox } from './guardian-entity-combobox';
import { indicateStaffForDependent } from './guardian-actions.api';

function formatFeedback(ok: boolean, json: Record<string, unknown>, depName: string, targetName: string): string {
  if (!ok) return (typeof json.message === 'string' && json.message) || 'Erro ao solicitar vínculo.';
  const data = json.data as { alreadyExists?: boolean; status?: string } | undefined;
  if (data?.alreadyExists && data.status === 'ACTIVE') return `${depName} já possui vínculo ativo com ${targetName}.`;
  if (data?.alreadyExists && data.status === 'PENDING') return `Já existe solicitação pendente de ${depName} para ${targetName}.`;
  return `Solicitação enviada para ${targetName}. Acompanhe na aba Avisos.`;
}

function isUnlinkedMinor(dependent: DependentSummary): boolean {
  if (dependent.isAdultBeneficiary) return false;
  return dependent.acceptedLinks ? dependent.acceptedLinks.length === 0 : !dependent.trainingCenterId;
}

export function DependentLinkRequestInline({ dependent }: { dependent: DependentSummary }) {
  const [expanded, setExpanded] = useState(false);
  const [selectedEntity, setSelectedEntity] = useState<EntitySearchItem | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  if (!isUnlinkedMinor(dependent)) return null;

  const handleRequest = async () => {
    if (!selectedEntity) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const result = await indicateStaffForDependent({
        playerId: dependent.playerId,
        indication: { kind: selectedEntity.kind, targetId: selectedEntity.id },
      });
      setFeedback(formatFeedback(result.ok, result.json, dependent.name, selectedEntity.name));
      if (result.ok) setSelectedEntity(null);
    } finally {
      setSubmitting(false);
    }
  };

  if (!expanded) {
    return (
      <div className="border-t border-telemetry-border/15 pt-3 flex items-center justify-between gap-2 flex-wrap">
        <span className="text-xs text-telemetry-text-muted">Sem clube ou treinador particular vinculado.</span>
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="min-h-[40px] sm:min-h-[32px] px-3 py-1.5 rounded-lg border border-telemetry-blue/40 bg-telemetry-blue/10 text-telemetry-blue-light hover:bg-telemetry-blue/20 text-xs font-semibold transition-colors"
        >
          Vincular a clube ou treinador
        </button>
      </div>
    );
  }

  return (
    <div className="border-t border-telemetry-border/15 pt-3 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold text-telemetry-text-primary">Solicitar vínculo a clube ou treinador</p>
        <button type="button" onClick={() => setExpanded(false)} className="text-xs text-telemetry-text-muted hover:text-telemetry-text-primary">Fechar</button>
      </div>
      {!dependent.consents.DATA && (
        <p className="text-xs text-telemetry-alert-light">O consentimento DATA precisa estar ativo para que o clube ou treinador aceite.</p>
      )}
      <div className="flex flex-col sm:flex-row gap-2">
        <GuardianEntityCombobox selected={selectedEntity} onSelect={setSelectedEntity} disabled={submitting} />
        <button
          type="button" onClick={handleRequest} disabled={!selectedEntity || submitting}
          className="min-h-[44px] sm:min-h-[36px] px-4 py-2 rounded-lg bg-telemetry-blue hover:bg-telemetry-blue/90 text-white text-xs font-semibold transition-colors disabled:opacity-50 whitespace-nowrap"
        >
          {submitting ? 'Enviando...' : 'Solicitar vínculo'}
        </button>
      </div>
      {feedback && <p className="text-xs text-telemetry-blue-light">{feedback}</p>}
    </div>
  );
}
