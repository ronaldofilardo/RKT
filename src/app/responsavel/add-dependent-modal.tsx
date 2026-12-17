'use client';

import { useState } from 'react';
import { ConviteConsentBoxes } from './convite/[token]/convite-consent-boxes';
import { AddDependentFields } from './add-dependent-fields';

interface AddDependentModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (playerId: string) => void;
}

/** Modal para responsável já autenticado adicionar novo dependente com consentimento ECA próprio. */
export function AddDependentModal({ open, onClose, onCreated }: AddDependentModalProps) {
  const [minorName, setMinorName] = useState('');
  const [minorBirthDate, setMinorBirthDate] = useState('');
  const [minorCpf, setMinorCpf] = useState('');
  const [relationship, setRelationship] = useState<'PAI' | 'MAE' | 'TUTOR_LEGAL'>('PAI');
  const [dataConsent, setDataConsent] = useState(false);
  const [broadcastConsent, setBroadcastConsent] = useState(false);
  const [statsConsent, setStatsConsent] = useState(false);
  const [declaration, setDeclaration] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const purposes = ['DATA', broadcastConsent && 'BROADCAST', statsConsent && 'STATS'].filter(Boolean);
      const res = await fetch('/api/guardians/me/dependents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          minorName, minorBirthDate, minorCpf: minorCpf || undefined,
          relationship, purposes, declaration, termsVersion: '2.0',
        }),
      });
      const json = await res.json();
      if (!res.ok) { setError(json.message || 'Não foi possível cadastrar o dependente.'); return; }
      setMinorName(''); setMinorBirthDate(''); setMinorCpf('');
      setDataConsent(false); setBroadcastConsent(false); setStatsConsent(false); setDeclaration(false);
      onCreated(json.playerId);
    } catch {
      setError('Erro de conexão ao cadastrar dependente.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" role="dialog" aria-modal="true" aria-labelledby="add-dependent-title">
      <div className="bg-telemetry-card border border-telemetry-border/30 rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-2xl">
        <div className="flex items-start justify-between border-b border-telemetry-border/20 pb-3">
          <div>
            <h2 id="add-dependent-title" className="text-lg font-bold text-telemetry-text-primary">Adicionar Dependente (ECA Digital)</h2>
            <p className="text-xs text-telemetry-text-muted">Cada menor possui termo de consentimento e vínculo independentes.</p>
          </div>
          <button type="button" onClick={onClose} disabled={submitting} aria-label="Fechar" className="text-telemetry-text-muted hover:text-telemetry-text-primary">✕</button>
        </div>
        {error && <div role="alert" className="p-3 bg-telemetry-error/10 border border-telemetry-error/30 text-telemetry-error text-xs rounded-lg">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-3">
          <AddDependentFields
            minorName={minorName} setMinorName={setMinorName}
            minorBirthDate={minorBirthDate} setMinorBirthDate={setMinorBirthDate}
            minorCpf={minorCpf} setMinorCpf={setMinorCpf}
            relationship={relationship} setRelationship={setRelationship}
          />
          <ConviteConsentBoxes
            dataConsent={dataConsent} setDataConsent={setDataConsent}
            broadcastConsent={broadcastConsent} setBroadcastConsent={setBroadcastConsent}
            statsConsent={statsConsent} setStatsConsent={setStatsConsent}
            declaration={declaration} setDeclaration={setDeclaration}
          />
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} disabled={submitting} className="px-4 py-2 rounded-lg border border-telemetry-border/30 text-xs text-telemetry-text-muted">Cancelar</button>
            <button type="submit" disabled={submitting || !dataConsent || !declaration || !minorName || !minorBirthDate} aria-busy={submitting} className="px-4 py-2 rounded-lg bg-telemetry-blue text-white text-xs font-semibold disabled:opacity-50">
              {submitting ? 'Salvando...' : 'Salvar Dependente'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
